<template>
  <section
    class="
      py-8
      sm:py-12
    "
  >
    <div
      class="
        mb-10 flex flex-wrap items-end justify-between gap-6
        sm:mb-14
      "
    >
      <div class="max-w-2xl">
        <p
          class="
            mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.22em]
            text-primary uppercase
          "
        >
          <span class="size-1.5 rounded-full bg-primary" />QuizPet Journal
        </p>
        <component
          :is="limit === 0 ? 'h1' : 'h2'"
          class="
            text-4xl font-semibold tracking-[-0.04em] text-highlighted
            sm:text-5xl
          "
        >
          {{ title }}
        </component>
        <p
          v-if="summary"
          class="mt-5 text-lg/8 text-muted"
        >
          {{ summary }}
        </p>
      </div>
      <CmsActionButton
        v-if="allNewsLink"
        :link="allNewsLink"
        :external="allNewsLink.isExternal"
        trailing
        icon="i-lucide-arrow-up-right"
        size="lg"
        color="neutral"
        variant="outline"
        class="rounded-full px-6"
      >
        {{ allNewsLink.label }}
      </CmsActionButton>
    </div>
    <div
      v-if="items.length"
      class="
        grid gap-x-7 gap-y-12
        md:grid-cols-2
        lg:grid-cols-3
      "
    >
      <article
        v-for="item in items"
        :key="item.documentId"
        class="group flex flex-col"
      >
        <NuxtLink
          :to="item.path"
          :aria-label="item.title"
          class="relative block overflow-hidden rounded-3xl ring-1 ring-default"
        >
          <BaseCmsImage
            :image="item.image"
            :alt="item.title"
            class="
              aspect-16/10 transition-transform duration-500
              motion-safe:group-hover:scale-105
            "
          />
          <span
            class="
              absolute right-4 bottom-4 flex size-10 items-center justify-center
              rounded-full bg-white text-slate-950 shadow-lg
              transition-transform
              group-hover:-rotate-45
            "
          ><UIcon
            name="i-lucide-arrow-up-right"
            class="size-5"
          /></span>
        </NuxtLink>
        <div class="flex flex-1 flex-col px-1 pt-6">
          <time
            :datetime="item.date"
            class="text-xs font-medium tracking-wide text-muted"
          >{{ formatDate(item.date) }}</time>
          <component
            :is="limit === 0 ? 'h2' : 'h3'"
            class="
              mt-3 text-2xl/8 font-semibold tracking-tight text-highlighted
            "
          >
            <NuxtLink
              :to="item.path"
              class="
                transition-colors
                hover:text-primary
              "
            >{{ item.title }}</NuxtLink>
          </component>
          <p class="mt-3 line-clamp-3 text-base/7 text-muted">
            {{ item.summary }}
          </p>
          <div
            class="
              mt-6 h-px bg-default transition-colors
              group-hover:bg-primary/40
            "
          />
        </div>
      </article>
    </div>
    <p
      v-else
      class="rounded-2xl border border-default p-6 text-muted"
    >
      {{ emptyText }}
    </p>
    <UPagination
      v-if="pagination && pagination.total > pagination.pageSize"
      :page="pagination.page"
      :itemsPerPage="pagination.pageSize"
      :total="pagination.total"
      :to="pageLink"
      class="mt-12 flex justify-center"
    />
  </section>
</template>

<script setup lang="ts">
import type { TCmsBlock } from "~/core/cms/types";

type TNewsWidget = Extract<TCmsBlock, { __component: "widgets.news-widget" }>;
const { title, summary, items, limit, emptyText, allNewsLink, pagination } =
  defineProps<{
    title: string;
    summary?: string | null;
    items: TNewsWidget["items"];
    limit: number;
    emptyText: string;
    allNewsLink?: TNewsWidget["allNewsLink"];
    pagination: TNewsWidget["pagination"];
  }>();
const { cmsLocale } = useCmsBootstrap();
const route = useRoute();
const pageLink = (page: number) => ({
  path: route.path,
  query: { ...route.query, page: page === 1 ? undefined : String(page) },
});
const formatDate = (date: string) =>
  new Intl.DateTimeFormat(cmsLocale.value || "uk", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
</script>
