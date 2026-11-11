import type { Core } from "@strapi/strapi";

import { widgetTranslationKeys } from "../../src/contracts/translations";
import { widgetTranslations } from "./translations";

type TStoredBlock = {
  id: number;
  __component: string;
  translations?: { id: number } & Record<string, unknown>;
};

export const backfillWidgetTranslations = async (strapi: Core.Strapi) => {
  const documents = strapi.documents("api::page.page");

  for (const locale of ["uk", "en"] as const) {
    for (const status of ["draft", "published"] as const) {
      const pages = await documents.findMany({
        locale,
        status,
        populate: { blocks: { populate: "*" } },
        limit: -1,
      });
      for (const page of pages) {
        for (const block of (page.blocks ?? []) as unknown as TStoredBlock[]) {
          if (!widgetTranslationKeys[block.__component]) continue;
          const defaults = widgetTranslations(block.__component, locale);
          const missing = Object.fromEntries(
            Object.entries(defaults).filter(
              ([field]) => block.translations?.[field] == null,
            ),
          );
          if (!Object.keys(missing).length) continue;
          const uid = block.__component
            .replace("widgets.", "translations.")
            .replace(/-widget$/, "");

          await strapi.db.transaction(async () => {
            if (block.translations) {
              await strapi.db.query(uid).update({
                where: { id: block.translations.id },
                data: missing,
              });
              return;
            }
            const translations = await strapi.db
              .query(uid)
              .create({ data: missing });
            await strapi.db.query(block.__component).update({
              where: { id: block.id },
              data: {
                translations: {
                  id: translations.id,
                  __pivot: { field: "translations", component_type: uid },
                },
              },
            });
          });
        }
      }
    }
  }
};
