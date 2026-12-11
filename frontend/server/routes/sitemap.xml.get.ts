import type { paths } from "../../app/core/cms/types/api.generated";

import {
  getCmsBootstrap,
  getCmsLocales,
  getCmsResource,
} from "../utils/cms-cache";
import { localizeCmsPath } from "../utils/cms-paths";

type TNewsSlugs
  = paths["/news-slugs"]["get"]["responses"][200]["content"]["application/json"];

const escapeXml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const locales = await getCmsLocales(config);
  const pathsByLocale = await Promise.all(
    locales.map(async ({ code }) => {
      const { locale, routes } = await getCmsBootstrap(config, code);
      const publicRoutes = routes.filter(
        route =>
          route.access === "public"
          && !route.noIndex
          && route.routeName !== "not-found",
      );
      const paths = publicRoutes
        .filter(route => !route.path.includes(":"))
        .map(route => route.path);
      const newsRoute = publicRoutes.find(
        route => route.routeName === "news-detail",
      );
      if (newsRoute?.path.includes(":slug")) {
        const slugs = await getCmsResource<TNewsSlugs>(config, "/news-slugs", {
          locale,
        });
        for (const slug of slugs) {
          const path = newsRoute.path.replace(
            ":slug",
            encodeURIComponent(slug),
          );
          if (!path.includes(":")) paths.push(path);
        }
      }
      return paths.map(path => localizeCmsPath(locales, path, locale));
    }),
  );
  const origin = getRequestURL(event).origin;
  const urls = [...new Set(pathsByLocale.flat())]
    .map(path => `<url><loc>${escapeXml(`${origin}${path}`)}</loc></url>`)
    .join("");

  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
});
