import { z } from "zod";

const nanoTime = z.string().regex(/^\d{18,19}$/);
const span = z.object({
  traceId: z.string().regex(/^[a-f\d]{32}$/),
  spanId: z.string().regex(/^[a-f\d]{16}$/),
  parentSpanId: z
    .union([z.literal(""), z.string().regex(/^[a-f\d]{16}$/)])
    .optional(),
  startTimeUnixNano: nanoTime,
  endTimeUnixNano: nanoTime,
  status: z.object({ code: z.number().int().min(0).max(2) }).optional(),
});

const payload = z.object({
  resourceSpans: z
    .array(
      z.object({
        scopeSpans: z.array(z.object({ spans: z.array(span).max(8) })).max(1),
      }),
    )
    .max(1),
});

export default defineEventHandler(async (event) => {
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT;
  if (!endpoint) throw createError({ statusCode: 404 });

  const parsed = payload.safeParse(await readBody(event));
  if (!parsed.success) throw createError({ statusCode: 400 });

  const spans = parsed.data.resourceSpans.flatMap(resource =>
    resource.scopeSpans.flatMap(scope => scope.spans),
  );
  const url = new URL(endpoint);
  url.pathname = `${url.pathname.replace(/\/$/, "")}/v1/traces`;

  await $fetch(url.href, {
    method: "POST",
    timeout: 2500,
    retry: 0,
    body: {
      resourceSpans: [
        {
          resource: {
            attributes: [
              {
                key: "service.name",
                value: { stringValue: "quizpet-browser" },
              },
            ],
          },
          scopeSpans: [
            {
              scope: { name: "quizpet-browser" },
              spans: spans.map(item => ({
                ...item,
                name: "browser.fetch",
                kind: 3,
              })),
            },
          ],
        },
      ],
    },
  }).catch(() => {
    throw createError({ statusCode: 503 });
  });
  return {};
});
