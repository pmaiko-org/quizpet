<template>
  <div>
    <p
      v-if="error"
      role="alert"
    >
      {{ $t("common.modalError") }}
      <UButton @click="load">
        {{ $t("common.modalRetry") }}
      </UButton>
    </p>
    <p
      v-else-if="!translations"
      role="status"
    >
      {{ $t("common.modalLoading") }}
    </p>
    <SetsFilters
      v-if="translations"
      v-model:search="draft.search"
      v-model:topicIds="draft.topicIds"
      v-model:englishLevelIds="draft.englishLevelIds"
      v-model:authorIds="draft.authorIds"
      :scope="controller.activeScope"
      :topics="controller.topics"
      :englishLevels="controller.englishLevels"
      :authors="controller.authors"
      :hasActiveFilters="hasDraftFilters"
      :optionsReady="controller.filterOptionsReady"
      :optionsError="controller.filterOptionsError"
      :applying="applying"
      @apply="handleApply"
      @clear="handleClear"
      @retryOptions="controller.refreshFilterOptions"
    />
  </div>
</template>

<script setup lang="ts">
import type { UnwrapNestedRefs } from "vue";

import type { IModalEntry } from "~/core/cms/modal-types";
import { MODAL_ENTRY_KEY } from "~/core/cms/modal-types";

import type { useSetsList } from "../composables/useSetsList";

const { controller, instanceKey } = defineProps<{
  controller: UnwrapNestedRefs<ReturnType<typeof useSetsList>>;
  instanceKey: string;
}>();
const modals = useCmsModal();
const draft = reactive({
  search: controller.search,
  topicIds: [...controller.topicIds],
  englishLevelIds: [...controller.englishLevelIds],
  authorIds: [...controller.authorIds],
});
const hasDraftFilters = computed(() =>
  Boolean(
    draft.search.trim() ||
    draft.topicIds.length ||
    draft.englishLevelIds.length ||
    (controller.activeScope === "all" && draft.authorIds.length),
  ),
);
const handleClear = () => {
  draft.search = "";
  draft.topicIds = [];
  draft.englishLevelIds = [];
  draft.authorIds = [];
};
const applying = ref(false);
const handleApply = async () => {
  if (applying.value) return;
  applying.value = true;
  try {
    await controller.applyFilters(draft);
    if (entry) await modals.close(entry.key);
  } finally {
    applying.value = false;
  }
};
const { cmsLocale } = useCmsBootstrap();
const { page } = useCmsPage();
const route = useRoute();
const translations = ref<Record<string, string> | null>(null);
const error = ref(false);
const i18n = useI18n({ useScope: "local", inheritLocale: true, messages: {} });
const request = new AbortController();
const entry = inject<IModalEntry | undefined>(MODAL_ENTRY_KEY, undefined);
const deactivate = () => {
  request.abort();
  controller.cancelFilterOptions();
};
if (entry) entry.deactivate = deactivate;
const load = async () => {
  error.value = false;
  try {
    const response = await $fetch<{ translations: Record<string, string> }>(
      "/api/cms/modals/panel",
      {
        query: {
          locale: cmsLocale.value,
          path: route.path,
          routeName: page.value?.routeName,
          instanceKey,
        },
        signal: request.signal,
      },
    );
    i18n.setLocaleMessage(cmsLocale.value, response.translations);
    translations.value = response.translations;
  } catch {
    if (!request.signal.aborted) error.value = true;
  }
};
onMounted(() => {
  void load();
  if (!controller.filterOptionsReady) void controller.refreshFilterOptions();
});
onUnmounted(() => {
  deactivate();
  if (entry) entry.deactivate = undefined;
});
watch(cmsLocale, load);
</script>
