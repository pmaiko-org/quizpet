import type { TCmsPageResolveResponse } from "../types";
import { parseCmsPageNumber } from "../utils/pagination";

export const useCmsPage = () => {
  const nuxtApp = useNuxtApp();
  const isPreview = useState("cms:is-preview", () =>
    import.meta.server
      ? useRequestHeader("cookie")?.includes("quizpet-cms-preview=") === true
      : false,
  );
  const requestedPage = useState("cms:page-number", () => 1);
  const requestedPath = useState("cms:page-path", () => "");
  const loadedSignature = useState<string | null>(
    "cms:page-loaded",
    () => null,
  );

  const asyncData = useAsyncData(
    "cms:page",
    () =>
      nuxtApp.$repository.cms.getPage<TCmsPageResolveResponse>(
        requestedPath.value,
        requestedPage.value,
      ),
    { immediate: false, dedupe: "cancel" },
  );

  const page = computed(() => asyncData.data.value?.page ?? null);
  const params = computed(() => asyncData.data.value?.params ?? {});

  const signatureOf = (path: string, page: number) =>
    `${path}:${page}:${isPreview.value ? "draft" : "published"}`;

  const load = async (path: string, pageQuery?: unknown) => {
    const pageNumber = parseCmsPageNumber(pageQuery);
    if (pageNumber === null)
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid page number",
      });
    if (loadedSignature.value === signatureOf(path, pageNumber)) {
      return asyncData.data.value ?? null;
    }

    requestedPath.value = path;
    requestedPage.value = pageNumber;
    await asyncData.execute();

    if (requestedPath.value !== path || requestedPage.value !== pageNumber) {
      return null;
    }

    const loaded = asyncData.data.value ?? null;
    loadedSignature.value = loaded ? signatureOf(path, pageNumber) : null;

    return loaded;
  };

  return {
    isPreview,
    data: asyncData.data,
    status: asyncData.status,
    error: asyncData.error,
    page,
    params,
    load,
  };
};
