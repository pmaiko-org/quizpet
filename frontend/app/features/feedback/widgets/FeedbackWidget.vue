<template>
  <div
    v-if="sent"
    role="status"
    class="py-6 text-center"
  >
    {{ t("success") }}
  </div>
  <form
    v-else
    class="space-y-4"
    @submit.prevent="handleSubmit"
  >
    <UFormField :label="t('name')">
      <UInput
        v-model="name"
        autocomplete="name"
        :maxlength="100"
        class="w-full"
      />
    </UFormField>
    <UFormField
      :label="t('email')"
      required
    >
      <UInput
        v-model="email"
        type="email"
        autocomplete="email"
        required
        :maxlength="254"
        class="w-full"
      />
    </UFormField>
    <UFormField
      :label="t('message')"
      required
    >
      <UTextarea
        v-model="message"
        required
        :maxlength="5000"
        :rows="5"
        class="w-full"
      />
    </UFormField>
    <p
      v-if="error"
      role="alert"
      class="text-error"
    >
      {{ error }}
    </p>
    <UButton
      type="submit"
      :loading="sending"
      :disabled="sending"
    >
      {{ sending ? t("sending") : t("submit") }}
    </UButton>
  </form>
</template>

<script setup lang="ts">
import { z } from "zod";

import type { IModalEntry } from "~/core/cms/modal-types";
import { MODAL_ENTRY_KEY } from "~/core/cms/modal-types";

const { t } = useCmsWidgetI18n();
const entry = inject<IModalEntry | undefined>(MODAL_ENTRY_KEY, undefined);
const { cmsLocale } = useCmsBootstrap();
const route = useRoute();
const name = ref("");
const email = ref("");
const message = ref("");
const sending = ref(false);
const sent = ref(false);
const error = ref("");
const dirty = computed(
  () => !sent.value && Boolean(name.value || email.value || message.value),
);
const schema = z.object({
  name: z.string().trim().max(100),
  email: z.email().max(254),
  message: z.string().trim().min(1).max(5000),
});
let submissionId = crypto.randomUUID();
let signature = "";
let controller: AbortController | undefined;
const deactivate = () => {
  controller?.abort();
};
if (entry) {
  entry.guard = () => !dirty.value || window.confirm(t("discard"));
  entry.dirty = () => dirty.value;
  entry.deactivate = deactivate;
}
const handleSubmit = async () => {
  if (sending.value) return;
  const parsed = schema.safeParse({
    name: name.value,
    email: email.value,
    message: message.value,
  });
  if (!parsed.success) {
    error.value = t("invalid");
    return;
  }
  const nextSignature = JSON.stringify(parsed.data);
  if (signature && signature !== nextSignature)
    submissionId = crypto.randomUUID();
  signature = nextSignature;
  sending.value = true;
  error.value = "";
  controller = new AbortController();
  try {
    await $fetch("/api/cms/feedback", {
      method: "POST",
      body: {
        ...parsed.data,
        submissionId,
        locale: cmsLocale.value,
        sourcePath: route.path,
      },
      signal: controller.signal,
    });
    sent.value = true;
  } catch {
    if (!controller.signal.aborted) error.value = t("error");
  } finally {
    sending.value = false;
  }
};
onUnmounted(() => {
  deactivate();
  if (entry) {
    entry.guard = undefined;
    entry.dirty = undefined;
    entry.deactivate = undefined;
  }
});
</script>
