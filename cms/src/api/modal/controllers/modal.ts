import type { Context } from "koa";
import { z } from "zod";
import { cmsModalRequestSchema, cmsModalCandidatesRequestSchema, cmsPanelRequestSchema } from "../../../contracts/cms";
import {
  getModal,
  getModalCandidates,
  getPanel,
} from "../../../utils/modal-content";
import { getLocaleSettings, resolveLocale } from "../../../utils/cms-content";
import {
  CMS_PREVIEW_TOKEN_HEADER,
  verifyPreviewToken,
} from "../../../utils/cms-preview";

const parseQuery = <T>(ctx: Context, schema: z.ZodType<T>): T => {
 const parsed = schema.safeParse(ctx.query);
 if (!parsed.success) ctx.throw(400, "Invalid modal query");
 return parsed.data;
};
const contextOf = async (ctx: Context) => {
  const query = parseQuery(ctx, cmsModalRequestSchema.omit({ key: true }));
  const locale = resolveLocale(await getLocaleSettings(strapi), query.locale);
  if (query.status === "draft") {
    const token = ctx.get(CMS_PREVIEW_TOKEN_HEADER);
    if (
      !verifyPreviewToken(
        token,
        { path: query.path, locale },
        process.env.CMS_PREVIEW_SECRET
      )
    )
      ctx.throw(401, "Invalid preview token");
  }
  return { ...query, locale };
};
export default {
  async content(ctx: Context) {
    const context = await contextOf(ctx);
    const { key } = parseQuery(ctx, cmsModalRequestSchema);
    const item = await getModal(strapi, key, context.locale, context.status);
    if (!item) return ctx.notFound("Modal not found");
    ctx.body = item;
  },
  async candidates(ctx: Context) {
    const context = await contextOf(ctx);
    const { routeName } = parseQuery(ctx, cmsModalCandidatesRequestSchema);
    ctx.body = await getModalCandidates(strapi, routeName, context.locale);
  },
  async panel(ctx: Context) {
    const context = await contextOf(ctx);
    const { routeName, instanceKey } = parseQuery(ctx, cmsPanelRequestSchema);
    const panel = await getPanel(
      strapi,
      routeName,
      instanceKey,
      context.locale,
      context.status
    );
    if (!panel) return ctx.notFound("Panel not found");
    ctx.body = panel;
  },
};
