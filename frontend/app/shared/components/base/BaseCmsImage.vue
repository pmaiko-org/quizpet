<template>
  <div class="relative isolate overflow-hidden bg-slate-900">
    <NuxtImg
      v-if="source && !failed"
      :key="source"
      :src="source"
      :alt="image?.alternativeText || alt"
      :width="image?.width || undefined"
      :height="image?.height || undefined"
      :sizes="sizes"
      :loading="loading"
      class="size-full object-cover"
      @error="handleImageError"
    />
    <div
      v-else
      class="
        relative flex size-full items-center justify-center overflow-hidden
        bg-linear-to-br from-slate-900 via-blue-950 to-slate-900
      "
      role="img"
      :aria-label="alt"
    >
      <div
        class="
          absolute -top-1/2 -right-1/4 size-full rounded-full bg-blue-400/15
          blur-3xl
        "
      />
      <div
        class="
          absolute -bottom-2/3 -left-1/4 size-full rounded-full bg-amber-200/10
          blur-3xl
        "
      />
      <div
        class="
          absolute inset-0
          bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)]
          bg-size-[32px_32px]
        "
      />
      <div class="relative flex items-center gap-5 text-white/80">
        <span
          class="
            flex size-16 -rotate-12 items-center justify-center rounded-2xl
            border border-white/20 bg-white/5 shadow-2xl backdrop-blur-sm
          "
        >
          <UIcon
            name="i-lucide-sparkles"
            class="size-7 text-blue-200"
          />
        </span>
        <span class="text-2xl font-semibold tracking-tight">QuizPet<span
          class="
            block pt-1 text-[10px] font-medium tracking-[0.3em] text-blue-200/60
            uppercase
          "
        >Journal</span></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ICmsImage {
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
}
const {
  image,
  alt = "",
  sizes = "100vw sm:50vw lg:33vw",
  loading = "lazy",
} = defineProps<{
  image?: ICmsImage | null;
  alt?: string;
  sizes?: string;
  loading?: "lazy" | "eager";
}>();
const source = computed(() => image?.url ?? "");
const failed = ref(false);
watch(source, () => {
  failed.value = false;
});
const handleImageError = () => {
  failed.value = true;
};
</script>
