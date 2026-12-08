import type { Core } from "@strapi/strapi";
import {
  cmsLinkPopulate,
  getCmsBlockPopulate,
} from "../../src/utils/cms-link-populate";
import { getLocaleSettings } from "../../src/utils/cms-content";

type TLegacyLink = { id: number; modal_key: string };
type TModalRow = {
  id: number;
  key: string;
  locale: string;
  publishedAt: string | null;
};
type TLinkOwner = { locale: string; status: "draft" | "published" };

export const restoreModalLinks = async (strapi: Core.Strapi) => {
  const key = "quizpet_modal_link_backfill";
  const snapshot = await strapi.db
    .connection("strapi_core_store_settings")
    .where({ key })
    .first();
  if (!snapshot) return;
  const links = JSON.parse(snapshot.value) as TLegacyLink[];
  const ids = new Set(links.map(link => link.id));
  const owners = new Map<number, TLinkOwner>();
  const visit = (value: unknown, owner: TLinkOwner) => {
    if (Array.isArray(value)) {
      for (const child of value) visit(child, owner);
      return;
    }
    if (!value || typeof value !== "object") return;
    const record = value as Record<string, unknown>;
    if (
      typeof record.id === "number" &&
      ids.has(record.id) &&
      typeof record.label === "string" &&
      "isExternal" in record
    )
      owners.set(record.id, owner);
    for (const child of Object.values(record)) visit(child, owner);
  };
  const locales = await getLocaleSettings(strapi);
  for (const { code: locale } of locales) {
    for (const uid of [
      "api::page.page",
      "api::global.global",
      "api::modal.modal",
    ] as const) {
      const statuses = strapi.contentTypes[uid].options?.draftAndPublish
        ? (["draft", "published"] as const)
        : (["published"] as const);
      for (const status of statuses) {
        const populate =
          uid === "api::global.global"
            ? {
                sidebarLinks: { populate: cmsLinkPopulate },
                footerLinks: { populate: cmsLinkPopulate },
                socialLinks: { populate: cmsLinkPopulate },
              }
            : { blocks: getCmsBlockPopulate(strapi, uid) };
        const records = await strapi
          .documents(uid)
          .findMany({ locale, status, populate: populate as never, limit: -1 });
        visit(records, { locale, status });
      }
    }
  }
  const modals = (await strapi.db
    .query("api::modal.modal")
    .findMany({
      select: ["id", "key", "locale", "publishedAt"],
    })) as TModalRow[];
  const remaining: TLegacyLink[] = [];
  await strapi.db.transaction(async () => {
    for (const legacy of links) {
      const current = await strapi.db
        .query("shared.link")
        .findOne({ where: { id: legacy.id }, populate: { modal: true } });
      if (!current || current.modal) continue;
      const owner = owners.get(legacy.id) ?? {
        locale: locales.find(item => item.isDefault)!.code,
        status: "published",
      };
      const candidates = modals.filter(modal => modal.key === legacy.modal_key);
      const target =
        candidates.find(
          modal =>
            modal.locale === owner.locale &&
            Boolean(modal.publishedAt) === (owner.status === "published")
        ) ??
        candidates.find(modal => modal.locale === owner.locale) ??
        candidates[0];
      if (!target) {
        remaining.push(legacy);
        continue;
      }
      await strapi.db
        .query("shared.link")
        .update({ where: { id: legacy.id }, data: { modal: target.id } });
    }
    if (remaining.length)
      await strapi.db
        .connection("strapi_core_store_settings")
        .where({ key })
        .update({ value: JSON.stringify(remaining) });
    else
      await strapi.db
        .connection("strapi_core_store_settings")
        .where({ key })
        .del();
  });
  if (remaining.length)
    strapi.log.warn(
      `Modal link migration: ${remaining.length} keys have no matching modal; their backup is retained`
    );
};
