<template>
  <Suspense @resolve="handleReady">
    <div
      v-if="!entry || entry.open || entry.displayed"
      class="space-y-5"
    >
      <CmsWidgetHost
        v-for="(block, index) in blocks"
        :key="`${block.__component}:${index}`"
        :component="components[block.__component]"
        :componentProps="propertiesOf(block)"
        :translations="'translations' in block ? block.translations : {}"
      />
    </div>
    <template #fallback>
      <p role="status">
        {{ $t("common.modalLoading") }}
      </p>
    </template>
  </Suspense>
</template>

<script setup lang="ts">
import type { IModalEntry, TModalContent } from "~/core/cms/modal-types";
import { MODAL_ENTRY_KEY } from "~/core/cms/modal-types";

import { modalWidgetRegistry } from "../registry/modalWidgetRegistry";

const entry = inject<IModalEntry | undefined>(MODAL_ENTRY_KEY, undefined);
const app = useNuxtApp();
onErrorCaptured(() => {
  if (entry) entry.error = true;
  return false;
});
const handleReady = () => {
  if (entry) app.$cmsModals.ready(entry);
};
const { blocks } = defineProps<{ blocks: TModalContent["blocks"] }>();
const components = modalWidgetRegistry;
const propertiesOf = (block: TModalContent["blocks"][number]) =>
  Object.fromEntries(
    Object.entries(block).filter(
      ([key]) => !["__component", "id", "translations"].includes(key),
    ),
  );
</script>
