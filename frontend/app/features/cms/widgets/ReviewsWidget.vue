<template>
  <section
    class="
      py-8
      sm:py-12
    "
  >
    <div class="mb-10 max-w-3xl">
      <h2
        class="
          text-3xl font-semibold tracking-tight
          sm:text-4xl
        "
      >
        {{ title }}
      </h2>
      <p
        v-if="summary"
        class="mt-4 text-lg text-muted"
      >
        {{ summary }}
      </p>
    </div>
    <div
      v-if="items.length"
      class="
        grid gap-6
        md:grid-cols-3
      "
    >
      <figure
        v-for="item in items"
        :key="item.documentId"
        class="
          flex flex-col rounded-3xl border border-default bg-elevated/50 p-7
        "
      >
        <div class="flex items-center gap-2 text-amber-500">
          <UIcon
            name="i-lucide-star"
            class="size-5"
          />
          <span class="font-semibold">{{ item.rating }} / 5</span>
        </div>
        <blockquote class="mt-5 flex-1 text-lg/8 text-highlighted">
          “{{ item.quote }}”
        </blockquote>
        <figcaption class="mt-6 border-t border-default pt-5">
          <p class="font-semibold">
            {{ item.author }}
          </p>
          <p
            v-if="item.role"
            class="mt-1 text-sm text-muted"
          >
            {{ item.role }}
          </p>
        </figcaption>
      </figure>
    </div>
    <p
      v-else
      class="rounded-2xl border border-default p-6 text-muted"
    >
      {{ emptyText }}
    </p>
  </section>
</template>

<script setup lang="ts">
import type { TCmsBlock } from "~/core/cms/types";

type TReviewsWidget = Extract<
  TCmsBlock,
  { __component: "widgets.reviews-widget" }
>;
const { title, summary, items, emptyText } = defineProps<{
  title: string;
  summary?: string | null;
  items: TReviewsWidget["items"];
  emptyText: string;
  limit: number;
}>();
</script>
