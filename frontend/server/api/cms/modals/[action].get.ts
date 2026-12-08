import type {
  TModalContent,
  TModalCandidate,
} from "../../../../app/core/cms/modal-types";
import { getCmsResource } from "../../../utils/cms-cache";
import { readPreviewToken } from "../../../utils/cms-preview";

export default defineEventHandler(async (event) => {
  const action = getRouterParam(event, "action");
  if (!["content", "candidates", "panel"].includes(action ?? ""))
    throw createError({ statusCode: 404 });
  const query = getQuery(event);
  const locale = typeof query.locale === "string" ? query.locale : "uk";
  const path = typeof query.path === "string" ? query.path : "/";
  const preview = readPreviewToken(event);
  const token
    = preview?.payload.locale === locale && preview.payload.path === path
      ? preview.token
      : undefined;
  const params: Record<string, string> = {
    locale,
    path,
    status: token ? "draft" : "published",
  };
  for (const key of ["key", "routeName", "instanceKey"])
    if (typeof query[key] === "string")
      params[key] = String(query[key]).slice(0, 120);
  setHeader(event, "Cache-Control", "no-store");
  setHeader(event, "X-CMS-Content-Status", params.status!);
  return getCmsResource<
    TModalContent | TModalCandidate[] | { translations: Record<string, string> }
  >(useRuntimeConfig(event), `/modals/${action}`, params, token);
});
