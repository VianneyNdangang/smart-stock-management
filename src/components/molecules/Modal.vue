<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";

interface Props {
  modelValue?: boolean;
  title?: string;
  description?: string;
  icon?: string; // nom Iconify, ex. 'i-tabler-edit'
  confirmLabel?: string;
  confirmLoading?: boolean;
  confirmDisabled?: boolean;
  cancelLabel?: string;
  /** Id d'un <form> : le bouton de confirmation le soumet (type="submit") */
  formId?: string;
  hideFooter?: boolean;
  hideConfirm?: boolean;
  hideCancel?: boolean;
  hideClose?: boolean;
  preventClose?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  confirmLoading: false,
  confirmDisabled: false,
  hideFooter: false,
  hideConfirm: false,
  hideCancel: false,
  hideClose: false,
  preventClose: false,
});

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  confirm: [];
  cancel: [];
  close: [];
}>();

const { t } = useI18n();

const isOpen = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    emit("update:modelValue", value);
    if (!value) emit("close");
  },
});

const dismissible = computed(() => !props.preventClose && !props.confirmLoading);

const handleCancel = () => {
  emit("cancel");
  isOpen.value = false;
};

const handleConfirm = () => {
  // Avec formId, c'est la soumission du formulaire qui déclenche l'action
  if (!props.formId) emit("confirm");
};
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :title="title"
    :description="description"
    :dismissible="dismissible"
    :close="!hideClose && dismissible"
  >
    <!-- Titre avec icône (optionnel) -->
    <template v-if="icon" #title>
      <span class="flex items-center gap-2">
        <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UIcon :name="icon" class="size-5" />
        </span>
        {{ title }}
      </span>
    </template>

    <!-- Contenu -->
    <template #body>
      <slot />
    </template>

    <!-- Pied de page -->
    <template v-if="!hideFooter" #footer>
      <slot name="footer">
        <div class="flex w-full items-center justify-end gap-2">
          <Button
            v-if="!hideCancel"
            color="neutral"
            variant="secondary"
            type="button"
            name="cancel"
            :label="cancelLabel ?? t('form.cancel')"
            :disabled="confirmLoading"
            @click="handleCancel"
          />

          <slot name="actions" />

          <Button
            v-if="!hideConfirm"
            :type="formId ? 'submit' : 'button'"
            :form="formId"
            name="confirm"
            variant="primary"
            :label="confirmLabel ?? t('form.confirm')"
            :loading="confirmLoading"
            :disabled="confirmDisabled"
            @click="handleConfirm"
          />
        </div>
      </slot>
    </template>
  </UModal>
</template>