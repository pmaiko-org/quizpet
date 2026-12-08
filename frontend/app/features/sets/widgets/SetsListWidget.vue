<template>
  <div class="space-y-6">
    <SetsHero
      :stats="stats"
      :pending="heroPending"
      @refresh="handleRefresh"
    />

    <SetsGrid
      :page="page"
      :scope="activeScope"
      :sets="sets"
      :meta="meta"
      :summaryText="summaryText"
      :pending="pending"
      :error="error"
      :deletingId="deletingSetId"
      :canDelete="canDelete"
      :hasActiveFilters="hasActiveFilters"
      @update:page="page = $event"
      @update:scope="selectScope"
      @clearFilters="clearFilters"
      @openFilters="handleOpenFilters"
      @refresh="handleRefresh"
      @delete="handleDeleteSet"
    />
  </div>
</template>

<script setup lang="ts">
import type { TModalDisplay } from "~/core/cms/modal-types";

const { instanceKey = "sets-list", filterDisplay } = defineProps<{
  instanceKey?: string;
  filterDisplay?: Partial<TModalDisplay> | null;
}>();
const { t } = useCmsWidgetI18n();
const modals = useCmsModal();
const key = `widget:${instanceKey}:filters`;
const { email } = useCurrentUser();

const state = useSetsList(email);
const {
  sets,
  meta,
  page,
  activeScope,
  hasActiveFilters,
  stats,
  summaryText,
  pending,
  heroPending,
  error,
  deletingSetId,
  canDelete,
  selectScope,
  clearFilters,
  deleteSet: handleDeleteSet,
  refresh: handleRefresh,
} = state;
const controller = reactive(state);
let unregister: (() => void) | undefined;
onMounted(() => {
  unregister = modals.register(key, {
    title: () => t("filters.title"),
    display: () => filterDisplay,
    load: () =>
      import("../components/SetsFiltersPanel.vue").then(
        module => module.default,
      ),
    props: () => ({
      controller,
      instanceKey,
    }),
  });
});
onUnmounted(() => unregister?.());
const handleOpenFilters = () => modals.open(key);
</script>
