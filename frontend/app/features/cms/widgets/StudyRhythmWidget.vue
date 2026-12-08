<template>
  <section
    class="
      relative isolate overflow-hidden border-y border-default bg-slate-950
      py-20
      sm:py-28
    "
  >
    <div
      class="
        pointer-events-none absolute -top-52 -left-36 size-144 rounded-full
        bg-blue-500/10 blur-[100px]
      "
    />
    <div
      class="
        pointer-events-none absolute -right-40 -bottom-72 size-168 rounded-full
        bg-emerald-400/10 blur-[100px]
      "
    />
    <UContainer
      class="
        relative grid items-center gap-16
        lg:grid-cols-[1.1fr_1fr] lg:gap-24
      "
    >
      <div class="max-w-2xl">
        <p
          class="
            flex items-center gap-3 text-xs font-semibold tracking-[0.24em]
            text-blue-300 uppercase
          "
        >
          <span class="h-px w-8 bg-blue-300/60" />{{ eyebrow }}
        </p>
        <h2
          class="
            mt-6 text-4xl/[1.15] font-semibold tracking-[-0.045em] text-balance
            text-white
            sm:text-5xl
          "
        >
          {{ title }}
        </h2>
        <p class="mt-6 max-w-xl text-lg/8 text-slate-400">
          {{ summary }}
        </p>
        <CmsActionButton
          v-if="primaryLink"
          :link="primaryLink"
          :external="primaryLink.isExternal"
          trailing
          icon="i-lucide-arrow-up-right"
          size="xl"
          class="mt-9 rounded-full px-7"
        >
          {{ primaryLink.label }}
        </CmsActionButton>
      </div>
      <div
        class="relative mx-auto w-full max-w-md py-8"
        aria-hidden="true"
      >
        <div
          class="
            absolute inset-x-7 inset-y-6 rotate-[-8deg] rounded-4xl border
            border-blue-200/15 bg-blue-300/5
          "
        />
        <div
          class="
            absolute inset-x-4 inset-y-7 rotate-[5deg] rounded-4xl border
            border-blue-200/15 bg-slate-900
          "
        />
        <div
          class="
            relative rounded-4xl border border-blue-100/20 bg-linear-to-br
            from-slate-800 to-slate-900 p-8 shadow-2xl shadow-black/30
            sm:p-10
          "
        >
          <div class="flex items-center justify-between">
            <span
              class="
                text-[10px] font-semibold tracking-[0.22em] text-blue-200/65
              "
            >{{ cardLabel }}</span><span
              class="
                flex size-10 items-center justify-center rounded-2xl border
                border-blue-200/15 bg-blue-200/5
              "
            ><UIcon
              name="i-lucide-sparkles"
              class="size-5 text-blue-200"
            /></span>
          </div>
          <p class="mt-12 text-3xl/10 font-medium tracking-tight text-white">
            {{ cardFront }}
          </p>
          <div
            class="my-7 h-px bg-linear-to-r from-blue-200/30 to-transparent"
          />
          <p class="text-base/7 text-blue-100/60">
            {{ cardBack }}
          </p>
          <div class="mt-10 flex items-center justify-between">
            <span class="text-xs font-bold tracking-wider text-white/80">QuizPet</span><span
              class="
                flex size-8 items-center justify-center rounded-full
                bg-blue-200/10
              "
            ><UIcon
              name="i-lucide-arrow-right"
              class="size-4 text-blue-200"
            /></span>
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>

<script setup lang="ts">
import type { TCmsLink } from "~/core/cms/types";

const { eyebrow, title, summary, cardLabel, cardFront, cardBack, primaryLink } =
  defineProps<{
    eyebrow: string;
    title: string;
    summary: string;
    cardLabel: string;
    cardFront: string;
    cardBack: string;
    primaryLink?: TCmsLink | null;
  }>();
</script>
