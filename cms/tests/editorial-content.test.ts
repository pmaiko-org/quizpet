import assert from "node:assert/strict";
import { test } from "node:test";
import type { Core } from "@strapi/strapi";

import { resolveEditorialBlocks } from "../src/utils/editorial-content";
import { backfillEditorialBlocks } from "../scripts/seed/backfill-editorial";

test("editorial blocks select featured reviews and newest news in the requested locale and publication state", async () => {
  const calls: { uid: string; params: Record<string, unknown> }[] = [];
  const strapi = {
    documents: (uid: string) => ({
      count: async () => 25,
      findMany: async (params: Record<string, unknown>) => {
        calls.push({ uid, params });
        return [
          {
            documentId: uid,
            slug: "match",
            title: "Match",
            summary: "Preview",
            date: "2026-11-11",
            body: [{ type: "paragraph" }],
          },
        ];
      },
    }),
  } as unknown as Core.Strapi;
  const blocks = [
    { __component: "widgets.reviews-widget", limit: 3 },
    { __component: "widgets.news-widget", limit: 3 },
    { __component: "widgets.news-widget", limit: 0 },
    { __component: "widgets.heading-widget", title: "Untouched" },
  ];
  const result = await resolveEditorialBlocks(
    strapi,
    blocks,
    "en",
    "published"
  );
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[0]?.params.filters, { featured: true });
  assert.deepEqual(calls[0]?.params.sort, [
    { priority: "desc" },
    { createdAt: "desc" },
    { id: "asc" },
  ]);
  assert.deepEqual(calls[1]?.params.sort, [
    { date: "desc" },
    { createdAt: "desc" },
    { id: "asc" },
  ]);
  assert.equal(calls[1]?.params.limit, 3);
  assert.ok(!(calls[1]?.params.fields as string[]).includes("body"));
  assert.ok(!(calls[2]?.params.fields as string[]).includes("body"));
  assert.equal("body" in (result[1]!.items as object[])[0]!, false);
  assert.equal(
    (result[1]!.items as { path: string }[])[0]!.path,
    "/news/match"
  );
  assert.equal(calls[2]?.params.limit, 12);
  assert.equal(calls[2]?.params.start, 0);
  assert.deepEqual(result[2]?.pagination, { page: 1, pageSize: 12, total: 25 });
  assert.ok(
    calls.every(
      ({ params }) => params.locale === "en" && params.status === "published"
    )
  );
  assert.deepEqual(result[3], blocks[3]);
  await resolveEditorialBlocks(strapi, [blocks[0]!], "uk", "draft");
  assert.equal(calls[3]?.params.status, "draft");
  assert.equal(calls[3]?.params.locale, "uk");
});

test("editorial backfill appends missing blocks to draft and published rows without replacing content", async () => {
  const pages = [
    { id: 1, locale: "uk", blocks: [{ __component: "widgets.hero-widget" }] },
    {
      id: 2,
      locale: "en",
      blocks: [
        { __component: "widgets.hero-widget" },
        { __component: "widgets.reviews-widget" },
        { __component: "widgets.news-widget" },
      ],
    },
  ];
  const updates: {
    where: { id: number };
    data: { blocks: { set: { __component: string }[] } };
  }[] = [];
  let componentId = 10;
  const strapi = {
    db: {
      transaction: async (run: () => Promise<void>) => run(),
      query: (uid: string) => ({
        findMany: async () => pages,
        create: async () => ({ id: componentId++ }),
        update: async (params: (typeof updates)[number]) => {
          assert.equal(uid, "api::page.page");
          updates.push(params);
          pages
            .find(page => page.id === params.where.id)!
            .blocks.splice(0, Infinity, ...params.data.blocks.set);
        },
      }),
    },
  } as unknown as Core.Strapi;
  const defaults = () => [
    { __component: "widgets.reviews-widget", title: "Reviews" },
    {
      __component: "widgets.study-rhythm-widget",
      title: "Study",
      primaryLink: { label: "Start", url: "/login", isExternal: false },
    },
    {
      __component: "widgets.news-widget",
      title: "News",
      allNewsLink: { label: "All news", url: "/news", isExternal: false },
    },
  ];
  await backfillEditorialBlocks(strapi, defaults);
  assert.deepEqual(
    updates.map(update =>
      update.data.blocks.set.map(block => block.__component)
    ),
    [
      [
        "widgets.hero-widget",
        "widgets.reviews-widget",
        "widgets.study-rhythm-widget",
        "widgets.news-widget",
      ],
      [
        "widgets.hero-widget",
        "widgets.reviews-widget",
        "widgets.study-rhythm-widget",
        "widgets.news-widget",
      ],
    ]
  );
  await backfillEditorialBlocks(strapi, defaults);
  assert.equal(updates.length, 2);
  assert.equal(pages[0]?.blocks[0]?.__component, "widgets.hero-widget");
});

test("editorial seed preserves edits on reruns and fills a missing locale", async () => {
  const { seedEditorial } = await import("../scripts/seed/editorial");
  const stored = new Map<string, Record<string, unknown>>();
  const keyByDocumentId = new Map<string, string>();
  let writes = 0;
  const strapi = {
    documents: (uid: string) => ({
      findFirst: async ({
        locale,
        filters,
      }: {
        locale: string;
        filters: { seedKey: string };
      }) => stored.get(`${uid}:${filters.seedKey}:${locale}`),
      create: async ({
        locale,
        data,
      }: {
        locale: string;
        data: { seedKey: string };
      }) => {
        const documentId = `document-${writes++}`;
        keyByDocumentId.set(documentId, data.seedKey);
        const result = { documentId, ...data };
        stored.set(`${uid}:${data.seedKey}:${locale}`, result);
        return result;
      },
      update: async ({
        documentId,
        locale,
        data,
      }: {
        documentId: string;
        locale: string;
        data: Record<string, unknown>;
      }) => {
        writes++;
        stored.set(`${uid}:${keyByDocumentId.get(documentId)}:${locale}`, {
          documentId,
          ...data,
        });
      },
    }),
  } as unknown as Core.Strapi;
  await seedEditorial(strapi);
  assert.equal(stored.size, 14);
  const review = stored.get("api::review.review:sample-review-1:uk")!;
  assert.equal(review.author, "Олена");
  review.quote = "Editorial change";
  await seedEditorial(strapi);
  assert.equal(writes, 14);
  assert.equal(review.quote, "Editorial change");
  stored.delete("api::review.review:sample-review-1:en");
  await seedEditorial(strapi);
  assert.equal(stored.size, 14);
  assert.equal(writes, 15);
});

test("only the detail block loads an article body and respects locale and publication status", async () => {
  let query: Record<string, unknown> = {};
  const article = {
    documentId: "article",
    title: "Title",
    summary: "Summary",
    date: "2026-11-11",
    body: [
      { type: "paragraph", children: [{ type: "text", text: "Full article" }] },
    ],
    image: null,
  };
  const strapi = {
    documents: () => ({
      findFirst: async (params: Record<string, unknown>) => {
        query = params;
        return article;
      },
    }),
  } as unknown as Core.Strapi;
  const [block] = await resolveEditorialBlocks(
    strapi,
    [{ __component: "widgets.news-detail-widget", backLabel: "All news" }],
    "en",
    "published",
    {
      newsPath: "/en/news",
      detailPath: "/en/news/:slug",
      params: { slug: "match" },
    }
  );
  assert.deepEqual(query.filters, { slug: "match" });
  assert.equal(query.locale, "en");
  assert.equal(query.status, "published");
  assert.ok((query.fields as string[]).includes("body"));
  assert.deepEqual(block?.article, article);
  assert.equal(block?.backPath, "/en/news");
  const [missing] = await resolveEditorialBlocks(
    strapi,
    [{ __component: "widgets.news-detail-widget" }],
    "uk",
    "published"
  );
  assert.equal(missing?.article, null);
});
