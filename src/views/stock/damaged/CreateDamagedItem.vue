<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('damagedItems.modify') : t('damagedItems.createTitle')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-alert-triangle'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="damaged-item-form"
    :ui="{ content: 'sm:max-w-lg' }"
  >
    <UForm
      id="damaged-item-form"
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
        :label="t('damagedItems.form.stock')"
        :placeholder="t('damagedItems.form.stockPlaceholder')"
      />

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          v-model="state.quantity"
          type="number"
          name="quantity"
          :label="t('damagedItems.form.quantity')"
          :icon="IconHash"
          placeholder="Ex: 5"
        />

        <Select
          v-model="state.reason"
          name="reason"
          :label="t('damagedItems.form.reason')"
          :options="reasonOptions"
          :placeholder="t('damagedItems.form.reasonPlaceholder')"
        />
      </div>

      <Textarea
        v-model="state.description"
        name="description"
        :label="t('damagedItems.form.description')"
        :placeholder="t('damagedItems.form.descriptionPlaceholder')"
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
import Select from "@/components/select/Select.vue";
import Textarea from "@/components/texterea/Textarea.vue";
import { useDamagedItemsStore } from "@/store/damagedItemsStore";

const props = defineProps<{
  item?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "saved"): void;
}>();

const store = useDamagedItemsStore();
const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);

const reasonOptions = computed(() => [
  { label: t("damagedItems.reasons.DAMAGED"), value: "DAMAGED" },
  { label: t("damagedItems.reasons.EXPIRED"), value: "EXPIRED" },
  { label: t("damagedItems.reasons.BROKEN"), value: "BROKEN" },
  { label: t("damagedItems.reasons.UNUSABLE"), value: "UNUSABLE" },
  { label: t("damagedItems.reasons.LOST"), value: "LOST" },
  { label: t("damagedItems.reasons.OTHER"), value: "OTHER" },
]);

const isEdit = computed(() => !!props.item?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const schema = z.object({
  stock: z.string().min(1, "Veuillez sélectionner un stock"),
  quantity: z.union([z.string(), z.number()]).refine(
    (v) => Number(v) > 0,
    "La quantité doit être supérieure à 0",
  ),
  reason: z.string().min(1, "Veuillez sélectionner un motif"),
  description: z.string().optional(),
});

const emptyState = () => ({
  stock: "",
  quantity: 1,
  reason: "DAMAGED",
  description: "",
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.item],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      stock: props.item?.stock ?? "",
      quantity: props.item?.quantity ?? 1,
      reason: props.item?.reason ?? "DAMAGED",
      description: props.item?.description ?? "",
    });
  },
  { immediate: true },
);

async function onSubmit() {
  submitting.value = true;
  try {
    await store.saveItem(
      {
        stock: state.stock,
        quantity: Number(state.quantity),
        reason: state.reason,
        description: state.description.trim(),
      },
      props.item?.id,
    );
    toast.add({
      title: isEdit.value
        ? "Déclaration mise à jour"
        : "Article endommagé enregistré",
      color: "success",
      icon: "i-tabler-circle-check",
    });
    emit("saved");
    emit("close");
  } catch {
    toast.add({
      title: "Échec de l'enregistrement",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    submitting.value = false;
  }
}
</script>
