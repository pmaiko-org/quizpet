import type { Core } from "@strapi/strapi";

import type { TLocale } from "./translations";

type TBlockSeed = {
  __component: string;
  allNewsLink?: { label: string; url: string; isExternal: boolean };
  primaryLink?: { label: string; url: string; isExternal: boolean };
} & Record<string, unknown>;

export const backfillEditorialBlocks = async (
  strapi: Core.Strapi,
  defaults: (locale: TLocale) => TBlockSeed[]
) => {
  const pages = await strapi.db.query("api::page.page").findMany({
    where: { routeName: "index", locale: { $in: ["uk", "en"] } },
    populate: ["blocks"],
  });
  for (const page of pages) {
    const blocks = page.blocks as { id: number; __component: string }[];
    const missing = defaults(page.locale as TLocale).filter(
      block =>
        !blocks.some(existing => existing.__component === block.__component)
    );
    if (!missing.length) continue;
    await strapi.db.transaction(async () => {
      const connect = [];
      for (const {
        __component,
        allNewsLink,
        primaryLink,
        ...data
      } of missing) {
        const linkField = primaryLink ? "primaryLink" : "allNewsLink";
        const linkData = primaryLink ?? allNewsLink;
        const link = linkData
          ? await strapi.db.query("shared.link").create({ data: linkData })
          : null;
        const component = await strapi.db.query(__component).create({
          data: {
            ...data,
            ...(link
              ? {
                  [linkField]: {
                    id: link.id,
                    __pivot: {
                      field: linkField,
                      component_type: "shared.link",
                    },
                  },
                }
              : {}),
          },
        });
        connect.push({
          id: component.id,
          __component,
          __pivot: { field: "blocks" },
        });
      }
      const references = blocks.map(({ id, __component }) => ({
        id,
        __component,
        __pivot: { field: "blocks" },
      }));
      for (const addition of connect) {
        const beforeNews =
          addition.__component === "widgets.study-rhythm-widget"
            ? references.findIndex(
                block => block.__component === "widgets.news-widget"
              )
            : -1;
        references.splice(
          beforeNews < 0 ? references.length : beforeNews,
          0,
          addition
        );
      }
      await strapi.db.query("api::page.page").update({
        where: { id: page.id },
        data: { blocks: { set: references } },
      });
    });
  }
};
