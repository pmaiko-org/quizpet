import assert from "node:assert/strict";
import { test } from "node:test";
import type { Core } from "@strapi/strapi";

import { seed } from "../scripts/seed";

test("seed clears only CMS content across all locales before seeding", async () => {
  const previous = process.env.CMS_SEED_CLEAR_CONTENT;
  const deleted: unknown[] = [];
  const stop = new Error("Locales reached");
  const strapi = {
    db: {
      query: () => ({
        findMany: async () => [
          { documentId: "one" },
          { documentId: "one" },
          { documentId: "two" },
        ],
      }),
    },
    documents: (uid: string) => ({
      delete: async (params: unknown) => deleted.push({ uid, params }),
    }),
    log: { info: () => {} },
    plugin: () => {
      throw stop;
    },
  } as unknown as Core.Strapi;

  try {
    delete process.env.CMS_SEED_CLEAR_CONTENT;
    await assert.rejects(seed(strapi), stop);
    assert.deepEqual(
      deleted,
      [
        "api::modal.modal",
        "api::global.global",
        "api::redirect.redirect",
        "api::page.page",
        "api::translation.translation",
        "api::review.review",
        "api::news-item.news-item",
      ].flatMap((uid) =>
        ["one", "two"].map((documentId) => ({
          uid,
          params: { documentId, locale: "*" },
        })),
      ),
    );

    deleted.length = 0;
    process.env.CMS_SEED_CLEAR_CONTENT = "false";
    await assert.rejects(seed(strapi), stop);
    assert.deepEqual(deleted, []);

    process.env.CMS_SEED_CLEAR_CONTENT = "invalid";
    await assert.rejects(seed(strapi), /must be true or false/);
    assert.deepEqual(deleted, []);
  } finally {
    if (previous === undefined) delete process.env.CMS_SEED_CLEAR_CONTENT;
    else process.env.CMS_SEED_CLEAR_CONTENT = previous;
  }
});
