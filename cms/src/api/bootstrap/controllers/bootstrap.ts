import type { Context } from "koa";

import {
  cmsBootstrapRequestSchema,
  cmsBootstrapResponseSchema,
  cmsNewsSlugsResponseSchema,
} from "../../../contracts/cms";
import {
  getBootstrap,
  getLocaleSettings,
  resolveLocale,
} from "../../../utils/cms-content";

export default {
  async newsSlugs(ctx: Context) {
    const { locale } = cmsBootstrapRequestSchema.parse(ctx.query);
    const settings = await getLocaleSettings(strapi);
    const entries = await strapi
      .documents("api::news-item.news-item")
      .findMany({
        locale: resolveLocale(settings, locale),
        status: "published",
        fields: ["slug"],
        filters: { slug: { $notNull: true, $ne: "" } },
        limit: -1,
      });

    ctx.body = cmsNewsSlugsResponseSchema.parse(
      entries.map(entry => entry.slug)
    );
  },

  async index(ctx: Context) {
    const { locale } = cmsBootstrapRequestSchema.parse(ctx.query);
    const settings = await getLocaleSettings(strapi);

    ctx.body = cmsBootstrapResponseSchema.parse(
      await getBootstrap(strapi, resolveLocale(settings, locale))
    );
  },
};
