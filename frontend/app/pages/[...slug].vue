<template>
  <CmsPageRenderer
    v-if="page"
    :page="page"
  />
</template>

<script setup lang="ts">
const { page } = useCmsPage();

if (!page.value) {
  throw createError({
    statusCode: 503,
    statusMessage: "CMS page is unavailable",
  });
}

if (import.meta.server && page.value.routeName === "not-found") {
  setResponseStatus(useRequestEvent()!, 404);
}

useCmsPageSeo();
</script>
