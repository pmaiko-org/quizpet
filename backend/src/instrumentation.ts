import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-proto";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { NodeSDK } from "@opentelemetry/sdk-node";
import {
  BatchSpanProcessor,
  TraceIdRatioBasedSampler,
} from "@opentelemetry/sdk-trace-node";

export function initializeTelemetry() {
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT;
  if (!endpoint) return;

  const traceUrl = new URL(endpoint);
  traceUrl.pathname = `${traceUrl.pathname.replace(/\/$/, "")}/v1/traces`;

  const traceExporter = new OTLPTraceExporter({
    url: traceUrl.href,
    timeoutMillis: 3000,
  });
  const exportSpans = traceExporter.export.bind(traceExporter);

  traceExporter.export = (spans, callback) => {
    exportSpans(
      spans.map(span => {
        const method =
          span.attributes["http.request.method"] ??
          span.attributes["http.method"];
        const statusCode =
          span.attributes["http.response.status_code"] ??
          span.attributes["http.status_code"];
        const attributes = {
          ...(typeof method === "string" && { "http.request.method": method }),
          ...(typeof statusCode === "number" && {
            "http.response.status_code": statusCode,
          }),
        };

        return {
          ...span,
          spanContext: () => ({ ...span.spanContext(), traceState: undefined }),
          name: typeof method === "string" ? method : "HTTP request",
          attributes,
          events: [],
          links: [],
          status: { code: span.status.code },
        };
      }),
      callback,
    );
  };

  const sdk = new NodeSDK({
    autoDetectResources: false,
    serviceName: "quizpet-backend",
    sampler: new TraceIdRatioBasedSampler(0.1),
    spanProcessors: [
      new BatchSpanProcessor(traceExporter, {
        maxQueueSize: 128,
        maxExportBatchSize: 32,
        exportTimeoutMillis: 3000,
      }),
    ],
    metricReaders: [],
    logRecordProcessors: [],
    instrumentations: [
      new HttpInstrumentation({ disableOutgoingRequestInstrumentation: true }),
    ],
  });

  sdk.start();
}
