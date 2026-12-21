<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('inventorySessions.editCount') : t('inventorySessions.newCount')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-list-check'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="inventory-count-form"
    :ui="{ content: 'sm:max-w-lg' }"
  >
    <UForm
      id="inventory-count-form"
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <Combobox
        v-model="state.stock"
        endpoint="inventory/stocks/"
        option-label="id"
        option-value="id"
        name="stock"
        :label="t('inventorySessions.form.stock')"
        :placeholder="t('inventorySessions.form.stockPlaceholder')"
      />

      <Input
        v-model="state.physical_quantity"
        type="number"
        name="physical_quantity"
        :label="t('inventorySessions.form.physicalQuantity')"
        :icon="IconHash"
        placeholder="Ex: 42"
      />

      <Textarea
        v-model="state.notes"
        name="notes"
        :label="t('inventorySessions.form.notes')"
        :placeholder="t('inventorySessions.form.countNotesPlaceholder')"
      />
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import { IconHash } from "@tabler/icons-vue";
import { z } from "zod";
import Combobox from "@/components/combobox/Combobox.vue";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import Textarea from "@/components/texterea/Textarea.vue";
import { useInventorySessionStore } from "@/store/inventorySessionStore";

const props = defineProps<{
  inventoryId: string;
  count?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "saved"): void;
}>();

const store = useInventorySessionStore();
const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);

const isEdit = computed(() => !!props.count?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const schema = z.object({
  stock: z.string().min(1, "Veuillez sélectionner un stock"),
  physical_quantity: z.union([z.string(), z.number()]).refine(
    (v) => Number(v) >= 0 && String(v).trim() !== "",
    "La quantité physique doit être positive",
  ),
  notes: z.string().optional(),
});

const emptyState = () => ({
  stock: "",
  physical_quantity: 0,
  notes: "",
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.count],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      stock: props.count?.stock ?? "",
      physical_quantity: props.count?.physical_quantity ?? 0,
      notes: props.count?.notes ?? "",
    });
  },
  { immediate: true },
);

async function onSubmit() {
  if (!props.inventoryId) return;
  submitting.value = true;
  try {
    await store.saveCount(
      props.inventoryId,
      {
        stock: state.stock,
        physical_quantity: Number(state.physical_quantity),
        notes: state.notes.trim(),
      },
      props.count?.id,
    );
    toast.add({
      title: isEdit.value ? "Comptage mis à jour" : "Comptage enregistré",
      color: "success",
      icon: "i-tabler-circle-check",
    });
    emit("saved");
    emit("close");
  } catch {
    toast.add({
      title: "Échec de l'enregistrement du comptage",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    submitting.value = false;
  }
}
</script>
