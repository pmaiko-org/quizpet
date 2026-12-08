import assert from "node:assert/strict";
import test from "node:test";
import type { Core } from "@strapi/strapi";
import { restoreModalLinks } from "../scripts/seed/restore-modal-links";
import { normalizeCmsLink } from "../src/utils/cms-content";
import {
  cmsLinkPopulate,
  getCmsBlockPopulate,
} from "../src/utils/cms-link-populate";
import { cmsSchemas } from "./helpers/cms-schemas";
import modalSchema from "../src/api/modal/content-types/modal/schema.json";
import linkSchema from "../src/components/shared/link.json";

test("a modal relation is projected to a stable key without exposing populated content", () => {
  const result = normalizeCmsLink(
    {
      label: "Contact",
      isExternal: true,
      url: "https://example.com",
      modal: { key: "feedback", blocks: [{ secret: "must not leave CMS" }] },
    },
    "en",
    "uk"
  );
  assert.deepEqual(result, {
    label: "Contact",
    path: "?modal=cms:feedback",
    modalKey: "feedback",
    isExternal: false,
    icon: null,
  });
  assert.equal("modal" in result!, false);
  assert.equal(
    normalizeCmsLink({ label: "Home", page: { path: "/" } }, "en", "uk")?.path,
    "/en"
  );
});

test("page and modal block queries populate only the selected modal key", () => {
  const strapi = cmsSchemas as Core.Strapi;
  for (const uid of ["api::page.page", "api::modal.modal"] as const) {
    const populate = getCmsBlockPopulate(strapi, uid);
    const callout = populate.on["widgets.callout-widget"];
    assert.deepEqual(callout.populate.primaryLink, {
      populate: cmsLinkPopulate,
    });
    assert.deepEqual(cmsLinkPopulate.modal, { fields: ["key"] });
    assert.ok(!JSON.stringify(callout.populate.primaryLink).includes("blocks"));
  }
  assert.equal(linkSchema.attributes.modal.relation, "manyToOne");
  assert.equal("modalKey" in linkSchema.attributes, false);
});

test("all automatic display settings use the native autoShow visibility condition", () => {
  for (const field of [
    "pages",
    "allPages",
    "audience",
    "delaySeconds",
    "autoShowPriority",
    "frequency",
    "campaignVersion",
  ] as const) {
    assert.deepEqual(modalSchema.attributes[field].conditions.visible, {
      "==": [{ var: "autoShow" }, true],
    });
  }
});

test("legacy keys restore owner locale and publication state without publishing drafts", async () => {
  const pending = [
    { id: 11, modal_key: "feedback" },
    { id: 12, modal_key: "feedback" },
    { id: 21, modal_key: "feedback" },
    { id: 22, modal_key: "feedback" },
    { id: 99, modal_key: "missing" },
  ];
  const writes: { id: number; modal: number }[] = [];
  let retained: unknown;
  const store = {
    where: () => ({
      first: async () => ({ value: JSON.stringify(pending) }),
      update: async (data: { value: string }) => {
        retained = JSON.parse(data.value);
      },
      del: async () => {
        retained = [];
      },
    }),
  };
  const strapi = {
    ...cmsSchemas,
    contentTypes: {
      ...cmsSchemas.contentTypes,
      "api::global.global": { options: {} },
    },
    plugin: () => ({
      service: () => ({
        find: async () => [
          { code: "uk", name: "Ukrainian" },
          { code: "en", name: "English" },
        ],
        getDefaultLocale: async () => "uk",
      }),
    }),
    documents: (uid: string) => ({
      findMany: async ({
        locale,
        status,
      }: {
        locale: string;
        status: string;
      }) =>
        uid === "api::page.page"
          ? [
              {
                blocks: [
                  {
                    primaryLink: {
                      id:
                        (locale === "uk" ? 10 : 20) +
                        (status === "draft" ? 1 : 2),
                      label: "Contact",
                      isExternal: false,
                    },
                  },
                ],
              },
            ]
          : [],
    }),
    db: {
      connection: () => store,
      transaction: async (callback: () => Promise<void>) => callback(),
      query: (uid: string) =>
        uid === "api::modal.modal"
          ? {
              findMany: async () => [
                { id: 1, key: "feedback", locale: "uk", publishedAt: null },
                { id: 2, key: "feedback", locale: "uk", publishedAt: "date" },
                { id: 3, key: "feedback", locale: "en", publishedAt: null },
                { id: 4, key: "feedback", locale: "en", publishedAt: "date" },
              ],
            }
          : {
              findOne: async ({ where }: { where: { id: number } }) => ({
                id: where.id,
                modal: where.id === 21 ? { id: 50 } : null,
              }),
              update: async ({
                where,
                data,
              }: {
                where: { id: number };
                data: { modal: number };
              }) => {
                writes.push({ id: where.id, modal: data.modal });
              },
            },
    },
    log: { warn: () => {} },
  } as unknown as Core.Strapi;
  await restoreModalLinks(strapi);
  assert.deepEqual(writes, [
    { id: 11, modal: 1 },
    { id: 12, modal: 2 },
    { id: 22, modal: 4 },
  ]);
  assert.deepEqual(retained, [{ id: 99, modal_key: "missing" }]);
});
