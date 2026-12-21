<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('stockForm.modifyBatch') : t('stockForm.newBatch')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-package-import'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="batch-form"
    :ui="{ content: 'sm:max-w-lg' }"
  >
    <UForm
      id="batch-form"
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <Input
        v-model="state.batch_number"
        type="text"
        name="batch_number"
        :label="t('stock.columns.batchName')"
        :icon="IconBarcode"
        placeholder="Ex: LOT-2026-001"
      />

      <Combobox
        endpoint="warehouses/"
        optionLabel="name"
        optionValue="id"
        v-model="state.warehouse"
        name="warehouse"
        :label="t('menu.warehouse')"
        :placeholder="t('stockForm.warehousePlaceholder')"
      />
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import type { FormSubmitEvent } from "@nuxt/ui";
import { IconBarcode } from "@tabler/icons-vue";
import { z } from "zod";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import Combobox from "@/components/combobox/Combobox.vue";
import { useStockStore } from "@/store/stockStore";

const props = defineProps<{
  batch?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const store = useStockStore();
const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);

const isEdit = computed(() => !!props.batch?.id);

const schema = z.object({
  batch_number: z.string().trim().min(1, "Le numéro de lot est requis"),
  warehouse: z.string().min(1, "Veuillez sélectionner un entrepôt"),
});

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const emptyState = () => ({
  batch_number: "",
  warehouse: "",
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.batch],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      batch_number: String(props.batch?.batch_number ?? props.batch?.name ?? ""),
      warehouse: props.batch?.warehouse?.id ?? props.batch?.warehouse ?? "",
    });
  },
  { immediate: true },
);

async function onSubmit(event: FormSubmitEvent<any>) {
  submitting.value = true;
  try {
    await store.createstock(event.data, props.batch?.id);
    toast.add({
      title: isEdit.value
        ? `Le lot ${event.data.batch_number} a été modifié`
        : `Le lot ${event.data.batch_number} a été créé`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
    await store.fetchstock(1);
    emit("close");
  } catch {
    toast.add({
      title: "Échec de l'opération",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    submitting.value = false;
  }
}
</script>
