const { httpFields } = require("./http.cjs");
const serviceName = process.env.OTEL_SERVICE_NAME;
const internalHosts = new Set((process.env.OTEL_INTERNAL_HTTP_HOSTS ?? "").split(",").filter(Boolean));

function sanitizeSpan(span) {
  const raw = span.attributes;
  const attributes = {};
  const method = raw["http.request.method"] ?? raw["http.method"];
  const client = span.kind === 2;
  let name = "Internal operation";
  if (method) {
    const url = raw["url.full"] ?? raw["http.url"];
    const parsed = URL.canParse(url) ? new URL(url) : undefined;
    const host = parsed?.hostname ?? raw["server.address"];
    const target = client && internalHosts.has(host) ? host : undefined;
    const path = raw["http.route"] ?? raw["url.path"] ?? raw["http.target"] ?? url;
    Object.assign(attributes, httpFields(method, path, raw["http.response.status_code"] ?? raw["http.status_code"], raw["page.route"]));
    const route = attributes["http.route"];
    const publicHost = host === "quizpet.mooo.com" || host === "www.quizpet.mooo.com";
    const address = target ?? (!client && (publicHost || internalHosts.has(host)) ? host : undefined);
    if (address) {
      attributes["server.address"] = attributes["http.host"] = address;
      const port = !publicHost && parsed?.port;
      if (port) attributes["server.port"] = Number(port);
      const origin = publicHost ? "https://" + address : "http://" + address + (port ? ":" + port : "");
      attributes["http.url"] = attributes["url.full"] = origin + route;
    }
    if (target) attributes["peer.service"] = target.replace(/^p-quizpet-/, "quizpet-");
    name = [attributes["http.method"], attributes["peer.service"], route].filter(Boolean).join(" ");
  }
  if (raw["db.system.name"] === "redis") {
    const operation = raw["db.operation.name"];
    attributes["db.system"] = attributes["db.system.name"] = "redis";
    attributes["db.operation.name"] = operation;
    attributes["peer.service"] = "quizpet-redis";
    name = "Redis " + operation;
  }
  const query = span.attributes["db.query.text"] ?? span.attributes["db.statement"];
  const operation = typeof query === "string" && query.match(/^\s*(SELECT|INSERT|UPDATE|DELETE|WITH|BEGIN|COMMIT|ROLLBACK)\b/i);
  if (operation && query.length <= 4096 && !/["'\\;]|--|\/\*|\$(?!\d)/.test(query.replace(/"[\w.]+"/g, ""))) {
    attributes["db.query.text"] = query.replace(/\$\d+|"[\w.]+"|\b\d[\w.]*(?:[+-]\d+)?|\.\d+/g, token =>
      token.startsWith("$") || token.startsWith('"') ? token : "?",
    );
  }
  if (operation || raw["db.system"] === "postgresql" || raw["db.system.name"] === "postgresql") {
    attributes["db.system"] = attributes["db.system.name"] = "postgresql";
    attributes["peer.service"] = "quizpet-db";
    const command = operation ? operation[1].toUpperCase() : /connect/i.test(span.name) ? "CONNECT" : "QUERY";
    attributes["db.operation.name"] = command;
    name = "PostgreSQL " + command;

  }
  return {
    ...span,
    spanContext: () => ({ ...span.spanContext(), traceState: undefined }),
    name,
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
  const { NodeSDK, resources } = require("@opentelemetry/sdk-node");
  const { BatchLogRecordProcessor } = require("@opentelemetry/sdk-logs");
  const { PeriodicExportingMetricReader } = require("@opentelemetry/sdk-metrics");
  const { BatchSpanProcessor, ParentBasedSampler, TraceIdRatioBasedSampler } = require("@opentelemetry/sdk-trace-node");

  const baseUrl = new URL(endpoint);
  const signalUrl = (signal) => {
    const url = new URL(baseUrl);
    url.pathname = `${url.pathname.replace(/\/$/, "")}/v1/${signal}`;
    return url.href;
  };
  const { context, trace } = require("@opentelemetry/api");
  const requests = new WeakMap();
  const traceExporter = new OTLPTraceExporter({ url: signalUrl("traces"), timeoutMillis: 3000 });
  const exportSpans = traceExporter.export.bind(traceExporter);
  traceExporter.export = (spans, callback) => exportSpans(spans.map(sanitizeSpan), callback);

  const sdk = new NodeSDK({
    autoDetectResources: false,
    serviceName,
    resource: resources.defaultResource().merge(resources.resourceFromAttributes({
      "deployment.environment": "production",
      "deployment.environment.name": "production",
    })),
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
        requestHook: (span, request) => {
          if (request.headers) requests.set(request, { start: performance.now(), path: request.url });
        },
        applyCustomAttributesOnSpan: (span, request, response) => {
          const info = requests.get(request);
          if (!info || typeof response.setHeader !== "function") return;
          const status = response.statusCode;
          const source = request.headers.referer;
          const fields = httpFields(request.method, request.route?.path ?? info.path, status,
            /^https?:\/\/(www\.)?quizpet\.mooo\.com\//i.test(source) ? source : undefined);
          span.setAttributes(fields);
          const duration = Math.round(performance.now() - info.start);
          const severity = status >= 500 ? "ERROR" : status >= 400 || duration >= 1000 ? "WARN" : "INFO";
          logs.getLogger("quizpet").emit({
            context: trace.setSpan(context.active(), span),
            severityNumber: SeverityNumber[severity],
            severityText: severity,
            body: `${serviceName} · ${fields["http.method"]} ${fields["http.route"]} → ${status} · ${duration} ms`,
            attributes: { ...fields, "duration_ms": duration },
          });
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
  registerRedisTracing();
  registerRuntimeMetrics();
}

function registerRedisTracing() {
  const { tracingChannel } = require("node:diagnostics_channel");
  const { trace, SpanKind, SpanStatusCode } = require("@opentelemetry/api");
  const tracer = trace.getTracer("quizpet-redis");
  const pending = new WeakMap();
  const commands = new Set(["GET", "SET", "DEL", "EXISTS", "EXPIRE", "TTL", "MGET", "MSET", "INCR", "EVAL", "EVALSHA", "HGET", "HSET", "SCAN"]);
  function finish(message, failed) {
    const span = pending.get(message);
    if (!span) return;
    pending.delete(message);
    if (failed) span.setStatus({ code: SpanStatusCode.ERROR });
    span.end();
  }
  tracingChannel("ioredis:command").subscribe({
    start(message) {
      if (!trace.getActiveSpan()?.isRecording()) return;
      const command = String(message.command).toUpperCase();
      const operation = commands.has(command) ? command : "COMMAND";
      pending.set(message, tracer.startSpan("Redis " + operation, {
        kind: SpanKind.CLIENT,
        attributes: { "db.system.name": "redis", "db.operation.name": operation },
      }));
    },
    asyncEnd: message => finish(message, false),
    error: message => finish(message, true),
  });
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
