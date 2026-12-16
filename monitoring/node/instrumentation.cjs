const httpAttributes = new Set([
  "http.request.method", "http.method", "http.response.status_code", "http.status_code",
]);

function sanitizeSpan(span) {
  const attributes = Object.fromEntries(
    Object.entries(span.attributes).filter(([key]) => httpAttributes.has(key)),
  );
  const method = attributes["http.request.method"] ?? attributes["http.method"];
  const route = span.attributes["http.route"];
  if (typeof route === "string" && /^\/[\w:./{}*-]{0,199}$/.test(route)) {
    attributes["http.route"] = route;
  }
  const query = span.attributes["db.query.text"] ?? span.attributes["db.statement"];
  const operation = typeof query === "string" && query.match(/^\s*(SELECT|INSERT|UPDATE|DELETE|WITH|BEGIN|COMMIT|ROLLBACK)\b/i);
  if (operation && query.length <= 4096 && !/["'\\;]|--|\/\*|\$(?!\d)/.test(query.replace(/"[\w.]+"/g, ""))) {
    attributes["db.query.text"] = query.replace(/\$\d+|"[\w.]+"|\b\d[\w.]*(?:[+-]\d+)?|\.\d+/g, token =>
      token.startsWith("$") || token.startsWith('"') ? token : "?",
    );
  }
  if (operation) attributes["db.system.name"] = "postgresql";
  return {
    ...span,
    spanContext: () => ({ ...span.spanContext(), traceState: undefined }),
    name: operation ? `PostgreSQL ${operation[1].toUpperCase()}` : [method, attributes["http.route"]].filter(Boolean).join(" ") || "Operation",
    attributes,
    events: [],
    links: [],
    status: { code: span.status.code },
  };
}

function initializeTelemetry() {
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT;
  if (!endpoint) return;

  const { logs, SeverityNumber } = require("@opentelemetry/api-logs");
  const { W3CTraceContextPropagator } = require("@opentelemetry/core");
  const { OTLPTraceExporter } = require("@opentelemetry/exporter-trace-otlp-proto");
  const { OTLPMetricExporter } = require("@opentelemetry/exporter-metrics-otlp-proto");
  const { OTLPLogExporter } = require("@opentelemetry/exporter-logs-otlp-proto");
  const { HttpInstrumentation } = require("@opentelemetry/instrumentation-http");
  const { PgInstrumentation } = require("@opentelemetry/instrumentation-pg");
  const { UndiciInstrumentation } = require("@opentelemetry/instrumentation-undici");
  const { NodeSDK } = require("@opentelemetry/sdk-node");
  const { BatchLogRecordProcessor } = require("@opentelemetry/sdk-logs");
  const { PeriodicExportingMetricReader } = require("@opentelemetry/sdk-metrics");
  const { BatchSpanProcessor, ParentBasedSampler, TraceIdRatioBasedSampler } = require("@opentelemetry/sdk-trace-node");

  const baseUrl = new URL(endpoint);
  const signalUrl = (signal) => {
    const url = new URL(baseUrl);
    url.pathname = `${url.pathname.replace(/\/$/, "")}/v1/${signal}`;
    return url.href;
  };
  const internalHosts = new Set((process.env.OTEL_INTERNAL_HTTP_HOSTS ?? "").split(","));
  const traceExporter = new OTLPTraceExporter({ url: signalUrl("traces"), timeoutMillis: 3000 });
  const exportSpans = traceExporter.export.bind(traceExporter);
  traceExporter.export = (spans, callback) => exportSpans(spans.map(sanitizeSpan), callback);

  const sdk = new NodeSDK({
    autoDetectResources: false,
    serviceName: process.env.OTEL_SERVICE_NAME,
    textMapPropagator: new W3CTraceContextPropagator(),
    sampler: new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(0.1) }),
    spanProcessors: [new BatchSpanProcessor(traceExporter, {
      maxQueueSize: 128, maxExportBatchSize: 32, exportTimeoutMillis: 3000,
    })],
    metricReaders: [new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter({ url: signalUrl("metrics") }),
      exportIntervalMillis: 60000,
      exportTimeoutMillis: 3000,
    })],
    logRecordProcessors: [new BatchLogRecordProcessor(
      new OTLPLogExporter({ url: signalUrl("logs") }),
      { maxQueueSize: 64, maxExportBatchSize: 16, exportTimeoutMillis: 3000 },
    )],
    instrumentations: [
      new HttpInstrumentation({
        ignoreIncomingRequestHook: request => ["/api/health", "/_health", "/api/telemetry/traces"].includes(request.url?.split("?")[0]),
        ignoreOutgoingRequestHook: request => !internalHosts.has(request.hostname ?? request.host),
        applyCustomAttributesOnSpan: (span, request, response) => {
          const statusCode = response.statusCode;
          if (typeof response.setHeader !== "function") return;

          const route = request.route?.path;
          if (typeof route === "string") {
            span.setAttribute("http.route", route);
          }

          if (statusCode >= 500) {
            logs.getLogger("quizpet").emit({
              severityNumber: SeverityNumber.ERROR,
              body: "HTTP server error",
              attributes: { "http.response.status_code": statusCode },
            });
          }
        },
      }),
      new UndiciInstrumentation({
        ignoreRequestHook: request => !internalHosts.has(new URL(request.origin).hostname),
      }),
      new PgInstrumentation({ enhancedDatabaseReporting: false, requireParentSpan: true }),
    ],
  });
  sdk.start();
  require("node:http");
  require("node:https");
  registerRuntimeMetrics();
}

function registerRuntimeMetrics() {
  const { monitorEventLoopDelay, performance, PerformanceObserver } = require("node:perf_hooks");
  const { metrics } = require("@opentelemetry/api");
  const meter = metrics.getMeter("quizpet-runtime");
  const eventLoopDelay = monitorEventLoopDelay({ resolution: 50 });
  eventLoopDelay.enable();
  let lastUtilization = performance.eventLoopUtilization();

  meter.createObservableCounter("process.cpu.time", { unit: "s" }).addCallback(result => {
    const usage = process.cpuUsage();
    result.observe(usage.user / 1e6, { "cpu.mode": "user" });
    result.observe(usage.system / 1e6, { "cpu.mode": "system" });
  });
  meter.createObservableGauge("process.memory.usage", { unit: "By" })
    .addCallback(result => result.observe(process.memoryUsage.rss()));
  meter.createObservableGauge("v8js.memory.heap.used", { unit: "By" })
    .addCallback(result => result.observe(process.memoryUsage().heapUsed));
  meter.createObservableGauge("nodejs.eventloop.delay.p99", { unit: "s" }).addCallback(result => {
    result.observe(eventLoopDelay.percentile(99) / 1e9);
    eventLoopDelay.reset();
  });
  meter.createObservableGauge("nodejs.eventloop.utilization", { unit: "1" }).addCallback(result => {
    const current = performance.eventLoopUtilization();
    result.observe(performance.eventLoopUtilization(current, lastUtilization).utilization);
    lastUtilization = current;
  });
  const gcDuration = meter.createHistogram("v8js.gc.duration", { unit: "s" });
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) {
      gcDuration.record(entry.duration / 1000, { "v8js.gc.type": entry.detail.kind });
    }
  }).observe({ entryTypes: ["gc"] });
}

module.exports = { initializeTelemetry };
