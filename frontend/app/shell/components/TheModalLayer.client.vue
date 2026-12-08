<template>
  <div class="pointer-events-none fixed inset-0">
    <div
      v-if="entry.pending && !entry.component && entry.open"
      role="status"
      class="
        pointer-events-auto fixed inset-0 grid place-content-center gap-4
        bg-black/50 p-6 text-white
      "
    >
      <p>{{ labels.loading }}</p>
      <UButton
        color="neutral"
        @click="handleClose"
      >
        {{ labels.close }}
      </UButton>
    </div>
    <Transition
      :name="transitionName"
      :appear="true"
      @afterEnter="handleShown"
      @afterLeave="handleAfterLeave"
    >
      <div
        v-if="visible && (entry.component || entry.error)"
        class="
          the-modal-layer pointer-events-auto fixed inset-0 flex items-center
          justify-center bg-black/50 p-4
        "
        :class="`
          the-modal-layer--${size}
        `"
        :inert="!active"
        :style="{ height: `${viewportHeight}px` }"
        :aria-hidden="!active || undefined"
        @click.self="handleClose"
      >
        <section
          ref="panel"
          class="
            the-modal-layer__panel relative flex max-h-full w-full flex-col
            overflow-hidden bg-default shadow-xl
          "
          :class="sizeClass"
          role="region"
          :aria-label="entry.title || labels.loading"
          tabindex="-1"
        >
          <header
            class="
              flex shrink-0 items-center justify-between gap-3 border-b
              border-default p-4
            "
          >
            <h2 class="flex-1 text-lg font-semibold">
              {{ entry.title || labels.loading }}
            </h2>
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              :aria-label="labels.close"
              @click="handleClose"
            />
          </header>
          <div class="the-modal-layer__body min-h-0 flex-1 overflow-y-auto p-4">
            <div
              v-if="entry.pending"
              role="status"
              class="flex items-center justify-center gap-2 p-8"
            >
              <UIcon
                name="i-lucide-loader-circle"
                class="animate-spin"
              />{{ labels.loading }}
            </div>
            <div
              v-else-if="entry.error"
              role="alert"
              class="space-y-4"
            >
              <p>{{ labels.error }}</p>
              <UButton @click="handleRetry">
                {{ labels.retry }}
              </UButton>
            </div>
            <component
              :is="entry.component"
              v-else-if="entry.component"
              v-bind="entry.props"
            />
          </div>
        </section>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import {
  useMediaQuery,
  usePreferredReducedMotion,
  useWindowSize,
} from "@vueuse/core";

import type { IModalEntry } from "~/core/cms/modal-types";
import { MODAL_ENTRY_KEY } from "~/core/cms/modal-types";

const { entry, active } = defineProps<{
  entry: IModalEntry;
  active: boolean;
}>();
const app = useNuxtApp();
provide(MODAL_ENTRY_KEY, entry);
const { t } = useI18n({ useScope: "global" });
const labels = computed(() => ({
  loading: t("common.modalLoading"),
  close: t("common.modalClose"),
  error: t("common.modalError"),
  retry: t("common.modalRetry"),
}));
const panel = useTemplateRef<HTMLElement>("panel");
const { height: viewportHeight } = useWindowSize({ type: "visual" });
const desktop = useMediaQuery("(min-width: 768px)");
const reduced = usePreferredReducedMotion();
const size = computed(() =>
  desktop.value
    ? (entry.display.desktopSize ?? "md")
    : (entry.display.mobileSize ?? "fullscreen"),
);
const animation = computed(() =>
  reduced.value === "reduce"
    ? "none"
    : desktop.value
      ? (entry.display.desktopAnimation ?? "fade")
      : (entry.display.mobileAnimation ?? "slide-up"),
);
const transitionName = computed(() => `the-modal-layer-${animation.value}`);
const sizeClass = computed(
  () =>
    ({
      sm: "max-w-sm rounded-xl",
      md: "max-w-xl rounded-xl",
      lg: "max-w-4xl rounded-xl",
      fullscreen: "max-w-none h-full rounded-none",
    })[size.value],
);
const visible = ref(true);
const previousFocus =
  entry.returnFocus ??
  (document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null);
watch(
  () => entry.open,
  (open) => {
    visible.value = open;
    if (!open && !entry.component && !entry.error)
      void nextTick(() => app.$cmsModals.afterLeave(entry));
  },
);
const focusPanel = () => {
  if (active) panel.value?.focus({ preventScroll: true });
};
watch(
  () => active,
  () => {
    if (active) void nextTick(focusPanel);
  },
);
watch(
  () => entry.pending,
  (pending) => {
    if (!pending && entry.component) {
      void nextTick(() => {
        focusPanel();
        if (entry.key.startsWith("widget:")) app.$cmsModals.ready(entry);
      });
    }
  },
);
onMounted(() => {
  focusPanel();
  if (!entry.pending && entry.component)
    if (entry.key.startsWith("widget:")) app.$cmsModals.ready(entry);
});
const handleShown = () => {
  if (!entry.pending && entry.component)
    if (entry.key.startsWith("widget:")) app.$cmsModals.ready(entry);
};
const handleClose = () => {
  if (active) void app.$cmsModals.close(entry.key);
};
const handleRetry = () => app.$cmsModals.retry(entry);
const handleAfterLeave = () => {
  if (entry.open) return;
  app.$cmsModals.afterLeave(entry);
  void nextTick(() => {
    if (previousFocus?.isConnected)
      previousFocus.focus({ preventScroll: true });
  });
};
</script>

<style scoped>
.the-modal-layer--fullscreen {
  padding: 0;
}
.the-modal-layer__panel {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
}
.the-modal-layer__body {
  overscroll-behavior: contain;
}
.the-modal-layer-fade-enter-active,
.the-modal-layer-fade-leave-active,
.the-modal-layer-slide-up-enter-active,
.the-modal-layer-slide-up-leave-active,
.the-modal-layer-slide-down-enter-active,
.the-modal-layer-slide-down-leave-active,
.the-modal-layer-slide-left-enter-active,
.the-modal-layer-slide-left-leave-active,
.the-modal-layer-slide-right-enter-active,
.the-modal-layer-slide-right-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}
.the-modal-layer-fade-enter-from,
.the-modal-layer-fade-leave-to {
  opacity: 0;
}
.the-modal-layer-slide-up-enter-from,
.the-modal-layer-slide-up-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
.the-modal-layer-slide-down-enter-from,
.the-modal-layer-slide-down-leave-to {
  opacity: 0;
  transform: translateY(-100%);
}
.the-modal-layer-slide-left-enter-from,
.the-modal-layer-slide-left-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}
.the-modal-layer-slide-right-enter-from,
.the-modal-layer-slide-right-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
