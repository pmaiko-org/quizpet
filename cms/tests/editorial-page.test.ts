import { cmsSchemas } from "./helpers/cms-schemas";
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Core } from "@strapi/strapi";
import { resolvePage } from "../src/utils/cms-content";
import { normalizeCmsMedia } from "../src/utils/cms-media";
import { resolveEditorialBlocks } from "../src/utils/editorial-content";

const fixture = (found: boolean, translated: boolean) => {
  const calls: {
    uid: string;
    action: string;
    params: Record<string, unknown>;
  }[] = [];
  const page = {
    documentId: "template",
    title: "Article",
    path: "/news/:slug",
    routeName: "news-detail",
    access: "public",
    layout: "default",
    showBreadcrumbs: false,
    blocks: [
      { id: 1, __component: "widgets.news-detail-widget", backLabel: "Back" },
    ],
  };
  const notFound = {
    ...page,
    documentId: "404",
    path: "/404",
    routeName: "not-found",
    title: "Not found",
    blocks: [],
  };
  const article = {
    documentId: "article",
    title: "Title",
    summary: "Summary",
    date: "2026-11-11",
    image: { url: "/uploads/cover.jpg", width: 1600, height: 900 },
    body: [
      { type: "paragraph", children: [{ type: "text", text: "Full article" }] },
    ],
  };
  const strapi = {
    ...cmsSchemas,
    log: console,
    plugin: () => ({
      service: () => ({
        find: async () => [
          { code: "uk", name: "Ukrainian" },
          { code: "en", name: "English" },
        ],
        getDefaultLocale: async () => "uk",
      }),
    }),
    documents: (uid: string) =>
      Object.fromEntries(
        ["findMany", "findFirst", "findOne"].map(action => [
          action,
          async (params: Record<string, unknown>) => {
            calls.push({ uid, action, params });
            if (uid === "api::page.page")
              return action === "findMany" ? [page, notFound] : page;
            if (action === "findOne")
              return translated
                ? { documentId: article.documentId, slug: "translated" }
                : null;
            return found ? article : null;
          },
        ])
      ),
  } as unknown as Core.Strapi;
  return { strapi, calls };
};

test("article alternates exclude unpublished or missing translations without loading their bodies", async () => {
  for (const translated of [false, true]) {
    const { strapi, calls } = fixture(true, translated);
    const result = await resolvePage(strapi, "/news/test", "uk", "published");
    assert.deepEqual(
      result.page.alternates,
      translated
        ? { uk: "/news/test", en: "/en/news/translated" }
        : { uk: "/news/test" }
    );
    const translation = calls.find(
      call =>
        call.uid === "api::news-item.news-item" && call.action === "findOne"
    )!;
    assert.deepEqual(translation.params, {
      documentId: "article",
      locale: "en",
      status: "published",
      fields: ["slug"],
    });
    assert.equal(result.page.seo.ogImage?.url, "/cms/uploads/cover.jpg");
    assert.equal(
      calls.filter(
        call => call.uid === "api::page.page" && call.action === "findMany"
      ).length,
      1
    );
    assert.equal(
      calls.filter(
        call => call.uid === "api::page.page" && call.action === "findFirst"
      ).length,
      Number(translated)
    );
  }
});

test("missing articles reuse the loaded not-found page without querying all pages twice", async () => {
  const { strapi, calls } = fixture(false, false);
  const result = await resolvePage(strapi, "/news/missing", "uk", "published");
  assert.equal(result.page.routeName, "not-found");
  assert.equal(result.page.seo.noIndex, true);
  assert.equal(calls.filter(call => call.action === "findMany").length, 1);
  assert.equal(
    calls.filter(call => call.uid === "api::news-item.news-item").length,
    1
  );
});

test("archive pagination bounds the query and skips earlier cards without fetching bodies", async () => {
  const calls: Record<string, unknown>[] = [];
  const strapi = {
    ...cmsSchemas,
    documents: () => ({
      count: async () => 30,
      findMany: async (params: Record<string, unknown>) => {
        calls.push(params);
        return [];
      },
    }),
  } as unknown as Core.Strapi;
  const [block] = await resolveEditorialBlocks(
    strapi,
    [{ __component: "widgets.news-widget", limit: 0 }],
    "en",
    "published",
    { newsPath: "/en/news", detailPath: "/en/news/:slug", params: {}, page: 2 }
  );
  assert.equal(calls[0]?.limit, 12);
  assert.equal(calls[0]?.start, 12);
  assert.ok(!(calls[0]?.fields as string[]).includes("body"));
  assert.deepEqual(block?.pagination, { page: 2, pageSize: 12, total: 30 });
});

test("CMS media URLs use the public prefix once and preserve external images", () => {
  assert.equal(
    normalizeCmsMedia({ url: "/uploads/a.jpg" })?.url,
    "/cms/uploads/a.jpg"
  );
  assert.equal(
    normalizeCmsMedia(normalizeCmsMedia({ url: "/uploads/a.jpg" }))?.url,
    "/cms/uploads/a.jpg"
  );
  assert.equal(
    normalizeCmsMedia({ url: "https://cdn.example.com/a.jpg" })?.url,
    "https://cdn.example.com/a.jpg"
  );
});
