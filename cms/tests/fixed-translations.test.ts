import { cmsSchemas } from "./helpers/cms-schemas";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { describe, it } from "node:test";
import type { Core } from "@strapi/strapi";

import {
  globalTranslationGroups,
  widgetTranslationValues,
  widgetTranslations,
} from "../scripts/seed/translations";
import { cmsBlockSchema } from "../src/contracts/cms";
import {
  globalTranslationKeys,
  globalTranslationMessages,
  translationField,
  translationFields,
  translationMessages,
  translationMessagesSchema,
  widgetTranslationKeys,
} from "../src/contracts/translations";
import { getBootstrap, resolvePage } from "../src/utils/cms-content";

type TLocale = "uk" | "en";
const locales = {
  find: async () => [
    { code: "uk", name: "Ukrainian" },
    { code: "en", name: "English" },
  ],
  getDefaultLocale: async () => "uk",
};
const plugin = () => ({ service: () => locales });

const globalFields = (locale: TLocale) =>
  Object.fromEntries(
    Object.entries(globalTranslationGroups).map(([namespace, entries]) => [
      namespace,
      translationFields(
        globalTranslationKeys[namespace as keyof typeof globalTranslationKeys],
        Object.fromEntries(
          Object.entries(entries).map(([key, values]) => [key, values[locale]])
        )
      ),
    ])
  );

describe("fixed translation contract", () => {
  for (const locale of ["uk", "en"] as const) {
    it(`reads the localized Single Type through bootstrap in ${locale}`, async () => {
      const fields = globalFields(locale);
      const strapi = {
        ...cmsSchemas,
        plugin,
        documents: (uid: string) => {
          if (uid === "api::translation.translation")
            return {
              findFirst: async (params: {
                locale: string;
                populate: object;
              }) => {
                assert.equal(params.locale, locale);
                assert.deepEqual(
                  Object.keys(params.populate).sort(),
                  Object.keys(globalTranslationKeys).sort()
                );
                return { ...fields, obsolete: "not exported" };
              },
            };
          if (uid === "api::page.page") return { findMany: async () => [] };
          if (uid === "api::global.global")
            return { findFirst: async () => ({ siteName: "QuizPet" }) };
          throw new Error(uid);
        },
      } as unknown as Core.Strapi;
      const result = await getBootstrap(strapi, locale);
      assert.deepEqual(result.translations, globalTranslationMessages(fields));
      assert.equal(
        result.translations["common.cancel"],
        globalTranslationGroups.common.cancel[locale]
      );
      assert.equal("obsolete" in result.translations, false);
    });

    it(`resolves every functional widget with only its declared messages in ${locale}`, async () => {
      const blocks = Object.keys(widgetTranslationKeys)
        .filter(uid => uid !== "widgets.feedback-widget")
        .map((uid, index) => ({
          id: index + 1,
          __component: uid,
          translations: {
            ...widgetTranslations(uid, locale),
            obsolete: "not exported",
          },
        }));
      const page = {
        documentId: "page",
        title: "Test",
        routeName: "test",
        path: "/test",
        access: "public",
        layout: "default",
        showBreadcrumbs: false,
        blocks,
      };
      const strapi = {
        ...cmsSchemas,
        plugin,
        log: { error: (message: string) => assert.fail(message) },
        documents: () => ({
          findMany: async () => [page],
          findFirst: async () => page,
        }),
      } as unknown as Core.Strapi;
      const result = await resolvePage(strapi, "/test", locale, "published");
      assert.equal(result.page.blocks.length, blocks.length);
      for (const block of result.page.blocks) {
        assert.ok("translations" in block);
        const values =
          widgetTranslationValues[
            block.__component as keyof typeof widgetTranslationValues
          ]?.[locale];
        assert.deepEqual(
          block.translations,
          block.__component === "widgets.sets-list-widget"
            ? Object.fromEntries(
                Object.entries(values ?? {}).filter(
                  ([key]) =>
                    !key.startsWith("filters.") ||
                    ["filters.title", "filters.clear"].includes(key)
                )
              )
            : values
        );
      }
    });
  }

  it("rejects undeclared, missing, and empty widget messages", () => {
    const uid = "widgets.people-hero-widget";
    const messages = translationMessages(
      widgetTranslationKeys[uid]!,
      widgetTranslations(uid, "en")
    );
    const schema = translationMessagesSchema(widgetTranslationKeys[uid]!);
    assert.equal(schema.safeParse(messages).success, true);
    assert.equal(
      schema.safeParse({ ...messages, garbage: "unused" }).success,
      false
    );
    assert.equal(
      schema.safeParse({ ...messages, title: undefined }).success,
      false
    );
    assert.equal(schema.safeParse({ ...messages, title: "" }).success, false);
    assert.equal(
      cmsBlockSchema.safeParse({
        id: 1,
        __component: uid,
        translations: [{ key: "title", value: "legacy" }],
      }).success,
      false
    );
  });

  it("never exports a free-form field as a translation key", () => {
    assert.equal(translationField("form.name.label"), "formNameLabel");
    assert.deepEqual(
      translationMessages(["form.name.label"], {
        formNameLabel: "Name",
        garbage: "unused",
      }),
      { "form.name.label": "Name" }
    );
  });
});

const require = createRequire(import.meta.url);
const migration = require("../database/migrations/2026.11.11T12.00.00.fixed-translation-fields.js");

describe("legacy translation migration", () => {
  const fixture = () => {
    const rows = new Map<string, Array<Record<string, unknown>>>();
    let legacy = true;
    const knex = Object.assign(
      (table: string) => ({
        del: async () => {
          rows.set(table, []);
        },
        where: (field: string, value: string) => ({
          del: async () => {
            rows.set(
              table,
              rows.get(table)!.filter(row => row[field] !== value)
            );
          },
        }),
      }),
      {
        schema: {
          hasTable: async (table: string) => rows.has(table),
          hasColumn: async () => legacy,
          dropTableIfExists: async (table: string) => {
            rows.delete(table);
          },
        },
      }
    );
    return {
      knex,
      rows,
      upgraded: () => {
        legacy = false;
      },
    };
  };

  it("removes all old global records, component links, and orphaned key/value rows", async () => {
    const { knex, rows, upgraded } = fixture();
    rows.set("translations", [{ key: "common.cancel" }, { key: "garbage" }]);
    rows.set("components_shared_translations", [{ key: "garbage" }]);
    for (const uid of Object.keys(widgetTranslationKeys).filter(
      uid => uid !== "widgets.feedback-widget"
    )) {
      const name = uid
        .replace("widgets.", "")
        .replace(/-widget$/, "")
        .replaceAll("-", "_");
      rows.set(`components_widgets_${name}_widgets_cmps`, [
        { component_type: "shared.translation" },
        { component_type: "other.component" },
      ]);
    }
    rows.set("admin_users", [{ id: 1 }]);
    rows.set("files", [{ id: 1 }]);
    await migration.up(knex);
    assert.deepEqual(rows.get("translations"), []);
    assert.equal(rows.has("components_shared_translations"), false);
    for (const [table, records] of rows) {
      if (table.endsWith("_cmps"))
        assert.deepEqual(records, [{ component_type: "other.component" }]);
    }
    assert.deepEqual(rows.get("admin_users"), [{ id: 1 }]);
    assert.deepEqual(rows.get("files"), [{ id: 1 }]);
    upgraded();
    rows.set("translations", [{ document_id: "singleton" }]);
    await migration.up(knex);
    assert.deepEqual(rows.get("translations"), [{ document_id: "singleton" }]);
  });

  it("also works on a fresh database without legacy tables", async () => {
    const { knex } = fixture();
    await migration.up(knex);
  });
});

describe("widget translation backfill", () => {
  it("fills draft and published components independently without publishing editorial changes", async () => {
    const { backfillWidgetTranslations } =
      await import("../scripts/seed/backfill-translations");
    const writes: Array<{
      uid: string;
      action: string;
      params: Record<string, unknown>;
    }> = [];
    const queries: Array<{ locale: string; status: string }> = [];
    const strapi = {
      ...cmsSchemas,
      documents: () => ({
        findMany: async (params: { locale: string; status: string }) => {
          queries.push(params);
          return [
            {
              blocks: [
                {
                  id: params.status === "draft" ? 10 : 20,
                  __component: "widgets.people-hero-widget",
                  ...(params.status === "draft"
                    ? { translations: { id: 100, title: "Editorial draft" } }
                    : {}),
                },
              ],
            },
          ];
        },
      }),
      db: {
        transaction: async (callback: () => Promise<void>) => callback(),
        query: (uid: string) => ({
          create: async (params: Record<string, unknown>) => {
            writes.push({ uid, action: "create", params });
            return { id: 200 };
          },
          update: async (params: Record<string, unknown>) => {
            writes.push({ uid, action: "update", params });
          },
        }),
      },
    } as unknown as Core.Strapi;
    await backfillWidgetTranslations(strapi);
    assert.deepEqual(
      queries.map(({ locale, status }) => [locale, status]),
      [
        ["uk", "draft"],
        ["uk", "published"],
        ["en", "draft"],
        ["en", "published"],
      ]
    );
    assert.equal(writes.length, 6);
    for (const locale of ["uk", "en"] as const) {
      const index = locale === "uk" ? 0 : 3;
      const { title, ...missing } = widgetTranslations(
        "widgets.people-hero-widget",
        locale
      );
      assert.deepEqual(writes[index], {
        uid: "translations.people-hero",
        action: "update",
        params: { where: { id: 100 }, data: missing },
      });
      assert.deepEqual(writes[index + 1], {
        uid: "translations.people-hero",
        action: "create",
        params: { data: { title, ...missing } },
      });
      assert.deepEqual(writes[index + 2], {
        uid: "widgets.people-hero-widget",
        action: "update",
        params: {
          where: { id: 20 },
          data: {
            translations: {
              id: 200,
              __pivot: {
                field: "translations",
                component_type: "translations.people-hero",
              },
            },
          },
        },
      });
    }
  });
});
