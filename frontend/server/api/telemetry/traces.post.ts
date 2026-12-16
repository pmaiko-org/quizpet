import { httpFields } from "@quizpet/telemetry/http.cjs";
import { z } from "zod";

const nanoTime = z.string().regex(/^\d{18,19}$/);
const span = z.object({
  attributes: z
    .array(
      z.object({
        key: z.string().max(64),
        value: z.object({
          stringValue: z.string().max(256).optional(),
          intValue: z.union([z.number(), z.string().max(3)]).optional(),
        }),
      }),
    )
    .max(12)
    .default([]),
  traceId: z.string().regex(/^[a-f\d]{32}$/),
  spanId: z.string().regex(/^[a-f\d]{16}$/),
  parentSpanId: z
    .union([z.literal(""), z.string().regex(/^[a-f\d]{16}$/)])
    .optional(),
  startTimeUnixNano: nanoTime,
  endTimeUnixNano: nanoTime,
  status: z.object({ code: z.number().int().min(0).max(2) }).optional(),
});

function browserSpan(item: z.infer<typeof span>) {
  const get = (key: string) =>
    item.attributes.find(field => field.key === key)?.value;
  if (!get("http.route")?.stringValue) {
    return { ...item, attributes: [], kind: 3, name: "browser.fetch" };
  }
  const fields = httpFields(
    get("http.method")?.stringValue,
    get("http.route")?.stringValue,
    Number(get("http.status_code")?.intValue),
    get("page.route")?.stringValue,
  );
  const route = fields["http.route"];
  const host = "quizpet.mooo.com";
  fields["http.host"] = fields["server.address"] = host;
  fields["http.url"] = fields["url.full"] = `https://${host}${route}`;
  const target = route.startsWith("/backend/")
    ? "quizpet-backend"
    : route.startsWith("/cms/")
      ? "quizpet-cms"
      : "quizpet-frontend";
  fields["peer.service"] = target;
  return {
    ...item,
    kind: 3,
    name: `${fields["http.method"]} ${target} ${route}`,
    attributes: Object.entries(fields).map(([key, value]) => ({
      key,
      value:
        typeof value === "number"
          ? { intValue: String(value) }
          : { stringValue: value },
    })),
  };
}

const payload = z.object({
  resourceSpans: z
    .array(
      z.object({
        scopeSpans: z.array(z.object({ spans: z.array(span).max(8) })).max(1),
      }),
    )
    .max(1),
});

export default defineEventHandler(async function relayTraces(event) {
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
                key: "deployment.environment",
                value: { stringValue: "production" },
              },
              {
                key: "deployment.environment.name",
                value: { stringValue: "production" },
              },
              {
                key: "service.name",
                value: { stringValue: "quizpet-browser" },
              },
            ],
          },
          scopeSpans: [
            {
              scope: { name: "quizpet-browser" },
              spans: spans.map(browserSpan),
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
