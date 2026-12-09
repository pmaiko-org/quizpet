import { getCmsBootstrap, getCmsLocales } from "../../utils/cms-cache";

export default defineEventHandler(async (event) => {
  setResponseHeader(event, "Cache-Control", "no-store");
  const config = useRuntimeConfig(event);
  const locales = await getCmsLocales(config);
  const locale = locales.find(item => item.isDefault);
  if (!locale) {
    throw createError({
      statusCode: 503,
      statusMessage: "CMS default locale is unavailable",
    });
  }

  const { routes } = await getCmsBootstrap(config, locale.code);
  const login = routes.find(route => route.routeName === "login");
  if (!login) {
    throw createError({
      statusCode: 503,
      statusMessage: "CMS login route is unavailable",
    });
  }

  return sendRedirect(event, `${login.path}?error=google_auth_state_invalid`);
});
