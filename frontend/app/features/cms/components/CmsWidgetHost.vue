<template>
  <component
    :is="component"
    v-bind="componentProps"
  />
</template>

<script setup lang="ts">
import type { Component } from "vue";

const { component, componentProps, translations } = defineProps<{
  component: Component;
  componentProps: Record<string, unknown>;
  translations: Record<string, string>;
}>();

const { locale } = useI18n({ useScope: "global" });

const local = useI18n({
  useScope: "local",
  inheritLocale: true,
  messages: { [locale.value]: translations },
});
watch(
  () => [locale.value, translations] as const,
  ([code, messages]) => local.setLocaleMessage(code, messages),
  { deep: true },
);
</script>
