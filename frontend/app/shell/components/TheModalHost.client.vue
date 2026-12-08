<template>
  <UModal
    :open="true"
    :fullscreen="true"
    :transition="false"
    :dismissible="false"
    :close="false"
    :title="top?.title || labels.loading"
    :description="labels.description"
    :ui="{
      overlay: 'hidden',
      content:
        'bg-transparent ring-0 shadow-none rounded-none pointer-events-none',
    }"
    :content="{ onEscapeKeyDown: handleEscape }"
  >
    <template #content>
      <TheModalLayer
        v-for="(entry, index) in entries"
        :key="entry.instance"
        :entry="entry"
        :active="top === entry"
        :style="{ zIndex: index + 1 }"
      />
    </template>
  </UModal>
</template>

<script setup lang="ts">
const app = useNuxtApp();
const { entries } = useCmsModal();
const top = computed(() =>
  [...entries.value].reverse().find(entry => entry.open),
);
const { t } = useI18n({ useScope: "global" });
const labels = computed(() => ({
  loading: t("common.modalLoading"),
  description: t("common.modalDescription"),
}));
const handleEscape = (event: KeyboardEvent) => {
  event.preventDefault();
  if (top.value) void app.$cmsModals.close(top.value.key);
};
</script>
