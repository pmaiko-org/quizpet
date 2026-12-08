import { getCmsBlockPopulate } from "./cms-link-populate";
import type { Core } from "@strapi/strapi";
import {
  cmsModalCandidatesSchema,
  cmsModalDisplaySchema,
  cmsModalResponseSchema,
} from "../contracts/cms";
import { getLocaleSettings, normalizeBlocks } from "./cms-content";
import {
  translationMessages,
  widgetTranslationKeys,
} from "../contracts/translations";

type TRecord = Record<string, unknown>;
export const getModal = async (
  strapi: Core.Strapi,
  key: string,
  locale: string,
  status: "draft" | "published"
) => {
  const item = await strapi.documents("api::modal.modal").findFirst({
    locale,
    status,
    filters: { key },
    populate: {
      display: true,
      blocks: getCmsBlockPopulate(strapi, "api::modal.modal") as never,
    },
  });
  if (!item) return null;
  const record = item as unknown as TRecord;
  const settings = await getLocaleSettings(strapi);
  return cmsModalResponseSchema.parse({
    ...record,
    display: cmsModalDisplaySchema.parse(record.display ?? {}),
    blocks: normalizeBlocks(
      strapi,
      `modal:${key}`,
      (record.blocks ?? []) as TRecord[],
      locale,
      settings.find(item => item.isDefault)!.code
    ),
  });
};
export const getModalCandidates = async (
  strapi: Core.Strapi,
  routeName: string,
  locale: string
) => {
  const items = await strapi.documents("api::modal.modal").findMany({
    locale,
    status: "published",
    filters: { autoShow: true },
    fields: [
      "key",
      "audience",
      "delaySeconds",
      "autoShowPriority",
      "frequency",
      "campaignVersion",
      "allPages",
    ],
    populate: { pages: { fields: ["routeName"] } },
    limit: 100,
  });
  return cmsModalCandidatesSchema.parse(
    items.filter(
      item =>
        item.allPages || item.pages?.some(page => page.routeName === routeName)
    )
  );
};
export const getPanel = async (
  strapi: Core.Strapi,
  routeName: string,
  instanceKey: string,
  locale: string,
  status: "draft" | "published"
) => {
  const page = await strapi.documents("api::page.page").findFirst({
    locale,
    status,
    filters: { routeName },
    populate: {
      blocks: getCmsBlockPopulate(strapi, "api::page.page") as never,
    },
  });
  const block = (page?.blocks as unknown as TRecord[] | undefined)?.find(
    item =>
      item.__component === "widgets.sets-list-widget" &&
      (item.instanceKey ?? "sets-list") === instanceKey
  );
  if (!block) return null;
  const keys = widgetTranslationKeys["widgets.sets-list-widget"]!.filter(
    key => key.startsWith("filters.") || key === "common.retry"
  );
  return { translations: translationMessages(keys, block.translations) };
};
