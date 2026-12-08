<template>
  <UButton
    :to="link.modalKey ? undefined : link.path"
    :target="link.isExternal ? '_blank' : undefined"
    :rel="link.isExternal ? 'noopener noreferrer' : undefined"
    :icon="link.icon ?? undefined"
    @click="handleOpen"
  >
    <slot>{{ link.label }}</slot>
  </UButton>
</template>

<script setup lang="ts">
import type { IModalEntry } from "../modal-types";
import { MODAL_ENTRY_KEY } from "../modal-types";
import type { TCmsLink } from "../types";

const { link } = defineProps<{ link: TCmsLink }>();
const modals = useCmsModal();
const parent = inject<IModalEntry | undefined>(MODAL_ENTRY_KEY, undefined);
const handleOpen = () => {
  if (link.modalKey) void modals.open(`cms:${link.modalKey}`, parent?.key);
};
</script>
