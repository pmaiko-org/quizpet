<template>
  <article
    class="
      pb-12
      sm:pb-20
    "
  >
    <div
      class="
        mx-auto max-w-4xl pt-6 pb-10
        sm:pt-10 sm:pb-14
      "
    >
      <NuxtLink
        :to="backPath"
        class="
          inline-flex items-center gap-2 text-sm text-muted transition-colors
          hover:text-primary
        "
      ><UIcon
        name="i-lucide-arrow-left"
        class="size-4"
      />{{ backLabel }}</NuxtLink>
      <p
        class="
          mt-10 text-xs font-semibold tracking-[0.24em] text-primary uppercase
        "
      >
        QuizPet Journal
      </p>
      <h1
        class="
          mt-5 text-4xl/[1.12] font-semibold tracking-[-0.045em] text-balance
          text-highlighted
          sm:text-6xl
        "
      >
        {{ article.title }}
      </h1>
      <p class="mt-6 max-w-3xl text-xl/8 text-muted">
        {{ article.summary }}
      </p>
      <div
        class="
          mt-8 flex items-center gap-3 border-t border-default pt-6 text-sm
          text-muted
        "
      >
        <span
          class="
            flex size-8 items-center justify-center rounded-full bg-primary/10
            text-xs font-bold text-primary
          "
        >Q</span>
        <span class="font-medium text-highlighted">QuizPet</span><span
          class="size-1 rounded-full bg-muted"
        /><time
          :datetime="article.date"
        >{{ formattedDate }}</time>
      </div>
    </div>
    <BaseCmsImage
      :image="article.image"
      :alt="article.title"
      loading="eager"
      sizes="100vw lg:1200px"
      class="
        aspect-16/10 rounded-3xl
        sm:aspect-21/9 sm:rounded-[2.5rem]
      "
    />
    <div
      class="
        mx-auto max-w-3xl pt-10
        sm:pt-16
      "
    >
      <div
        class="
          space-y-6 text-lg/9 text-toned
          [&_a]:text-primary [&_a]:underline
          [&_h2]:mt-12 [&_h2]:text-3xl/tight [&_h2]:font-semibold
          [&_h2]:tracking-tight [&_h2]:text-highlighted
          [&_h3]:mt-8 [&_h3]:text-2xl [&_h3]:font-semibold
          [&_ol]:list-decimal [&_ol]:pl-6
          [&_ul]:list-disc [&_ul]:pl-6
        "
      >
        <RichTextNode
          v-for="(node, index) in article.body"
          :key="index"
          :node="node as TCmsBlocksNode"
        />
      </div>
      <div class="mt-14 border-t border-default pt-8">
        <UButton
          :to="backPath"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="outline"
          size="lg"
          class="rounded-full"
        >
          {{ backLabel }}
        </UButton>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { TCmsBlock, TCmsBlocksNode } from "~/core/cms/types";

type TNewsDetailWidget = Extract<
  TCmsBlock,
  { __component: "widgets.news-detail-widget" }
>;
const { article, backLabel, backPath } = defineProps<{
  article: TNewsDetailWidget["article"];
  backLabel: string;
  backPath: string;
}>();
const { cmsLocale } = useCmsBootstrap();
const formattedDate = computed(() =>
  new Intl.DateTimeFormat(cmsLocale.value || "uk", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${article.date}T00:00:00Z`)),
);
</script>
