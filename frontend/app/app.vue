<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ClientOnly>
      <NuxtErrorBoundary v-if="entries.length">
        <LazyTheModalHost />
        <template #error="{ clearError }">
          <div
            role="alert"
            class="
              fixed inset-0 z-50 grid place-content-center gap-4 bg-default p-6
            "
          >
            <p>{{ $t("common.modalError") }}</p>
            <button
              type="button"
              @click="clearError"
            >
              {{ $t("common.modalRetry") }}
            </button>
            <button
              type="button"
              @click="closeTop"
            >
              {{ $t("common.modalClose") }}
            </button>
          </div>
        </template>
      </NuxtErrorBoundary>
    </ClientOnly>
  </UApp>
</template>

<script setup lang="ts">
const { entries, close } = useCmsModal();
const closeTop = () => {
  const top = entries.value.findLast(entry => entry.open);
  if (top) void close(top.key);
};
</script>
