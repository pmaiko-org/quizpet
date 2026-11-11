import type { Core } from "@strapi/strapi";
import { normalizeCmsMedia } from "./cms-media";

type TBlock = Record<string, unknown>;
type TEditorialContext = {
  newsPath: string;
  detailPath: string;
  params: Record<string, string>;
  page?: number;
};

export const resolveEditorialBlocks = async (
  strapi: Core.Strapi,
  blocks: TBlock[],
  locale: string,
  status: "draft" | "published",
  context: TEditorialContext = {
    newsPath: "/news",
    detailPath: "/news/:slug",
    params: {},
  }
): Promise<TBlock[]> =>
  Promise.all(
    blocks.map(async block => {
      if (block.__component === "widgets.reviews-widget") {
        const items = await strapi.documents("api::review.review").findMany({
          locale,
          status,
          filters: { featured: true },
          sort: [{ priority: "desc" }, { createdAt: "desc" }, { id: "asc" }],
          limit: Number(block.limit) || 3,
          fields: ["author", "role", "quote", "rating"],
        });
        return { ...block, items };
      }
      if (block.__component === "widgets.news-widget") {
        const archive = Number(block.limit) === 0;
        const page = archive ? context.page ?? 1 : 1;
        const pageSize = archive ? 12 : Number(block.limit) || 3;
        const documents = strapi.documents("api::news-item.news-item");
        const filters = { slug: { $notNull: true, $ne: "" } };
        const [entries, total] = await Promise.all([
          documents.findMany({
            locale,
            status,
            sort: [{ date: "desc" }, { createdAt: "desc" }, { id: "asc" }],
            filters,
            limit: pageSize,
            start: (page - 1) * pageSize,
            fields: ["title", "summary", "date", "slug"],
            populate: {
              image: { fields: ["url", "alternativeText", "width", "height"] },
            },
          }),
          archive ? documents.count({ locale, status, filters }) : Promise.resolve(0),
        ]);
        const items = entries.map(item => ({
            documentId: item.documentId,
            title: item.title,
            summary: item.summary,
            date: item.date,
            path: context.detailPath.replace(
              ":slug",
              encodeURIComponent(item.slug!)
            ),
            image: normalizeCmsMedia(item.image),
          }));
        return { ...block, items, pagination: archive ? { page, pageSize, total } : null };
      }
      if (block.__component === "widgets.news-detail-widget") {
        const entry = context.params.slug
          ? await strapi.documents("api::news-item.news-item").findFirst({
              locale,
              status,
              filters: { slug: context.params.slug },
              fields: ["title", "summary", "date", "body"],
              populate: {
                image: {
                  fields: ["url", "alternativeText", "width", "height"],
                },
              },
            })
          : null;
        return {
          ...block,
          backPath: context.newsPath,
          article: entry
            ? { ...entry, image: normalizeCmsMedia(entry.image) }
            : null,
        };
      }
      return block;
    })
  );
