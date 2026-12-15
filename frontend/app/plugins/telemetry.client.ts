export default defineNuxtPlugin({
  name: "telemetry",
  enforce: "pre",
  setup() {
    if (String(useRuntimeConfig().public.telemetryEnabled) !== "true") return;

    void initializeBrowserTelemetry().catch(() => {});
  },
});

async function initializeBrowserTelemetry() {
  const [
    { OTLPTraceExporter },
    { registerInstrumentations },
    { FetchInstrumentation },
    { resourceFromAttributes },
    { BatchSpanProcessor, TraceIdRatioBasedSampler, WebTracerProvider },
  ] = await Promise.all([
    import("@opentelemetry/exporter-trace-otlp-http"),
    import("@opentelemetry/instrumentation"),
    import("@opentelemetry/instrumentation-fetch"),
    import("@opentelemetry/resources"),
    import("@opentelemetry/sdk-trace-web"),
  ]);

  const endpoint = "/api/telemetry/traces";
  const exporter = new OTLPTraceExporter({
    url: endpoint,
    timeoutMillis: 3000,
  });
  const exportSpans = exporter.export.bind(exporter);
  exporter.export = (spans, callback) =>
    exportSpans(
      spans.map(span => ({
        ...span,
        name: "browser.fetch",
        spanContext: () => ({ ...span.spanContext(), traceState: undefined }),
        attributes: {},
        events: [],
        links: [],
        status: { code: span.status.code },
      })),
      callback,
    );

  const provider = new WebTracerProvider({
    resource: resourceFromAttributes({ "service.name": "quizpet-browser" }),
    sampler: new TraceIdRatioBasedSampler(0.1),
    spanProcessors: [
      new BatchSpanProcessor(exporter, {
        maxQueueSize: 32,
        maxExportBatchSize: 8,
        scheduledDelayMillis: 5000,
      }),
    ],
  });
  provider.register();
  const origin = location.origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  registerInstrumentations({
    instrumentations: [
      new FetchInstrumentation({
        ignoreUrls: [
          new RegExp(
            `^(?!${origin}/(?:backend|cms|api)/)|/api/telemetry/traces$`,
          ),
        ],
        ignoreNetworkEvents: true,
      }),
    ],
  });
}
