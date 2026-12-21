<template>
  <Modal
    :model-value="props.isOpen"
    :title="props.title"
    :confirm-loading="isSubmitting || props.loading"
    hide-footer
    @close="emit('close')"
  >
    <div class="max-w-md flex flex-col gap-3">
      <p class="text-(--text-thirdly) text-justify text-sm">
        {{ props.message }}
      </p>
      <div class="flex justify-end items-center gap-3 w-full mt-2">
        <Button
          name="cancel"
          color="neutral"
          :label="t('form.cancel')"
          type="button"
          variant="secondary"
          :disabled="isSubmitting || props.loading"
          :click="() => emit('close')"
        />
        <Button
          name="delete"
          color="error"
          :label="t('form.delete')"
          type="button"
          variant="primary"
          :loading="isSubmitting || props.loading"
          :click="handleConfirm"
        />
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Button from '@/components/button/Button.vue';
import Modal from '@/components/molecules/Modal.vue';
import { useI18n } from 'vue-i18n';

const props = defineProps<{
  loading?: boolean;
  id?: string | number;
  name?: string;
  title: string;
  message: string;
  isOpen: boolean;
  action: () => any;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const { t } = useI18n();
const isSubmitting = ref(false);

const handleConfirm = async () => {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  try {
    await props.action();
    emit("close");
  } finally {
    isSubmitting.value = false;
  }
};
</script>
