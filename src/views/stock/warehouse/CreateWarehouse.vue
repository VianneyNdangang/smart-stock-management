<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('warehouse.modify') : t('warehouse.new')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-building-warehouse'"
    :confirm-label="isEdit ? t('warehouse.form.modifyButton') : t('warehouse.form.createButton')"
    :confirm-loading="submitting"
    form-id="warehouse-form"
    :ui="{ content: 'sm:max-w-lg' }"
  >
    <UForm
      id="warehouse-form"
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <Input
        v-model="state.name"
        type="text"
        name="name"
        :label="t('warehouse.form.name')"
        :placeholder="t('warehouse.form.name')"
      />

      <Input
        v-model="state.location"
        type="text"
        name="location"
        :label="t('warehouse.form.location')"
        :icon="IconMapPin"
        :placeholder="t('warehouse.form.location')"
      />

      <Input
        v-model="state.region"
        type="text"
        name="region"
        :label="t('warehouse.form.region')"
        :icon="IconMap"
        placeholder="Ex: CM-LT, CM-CE, CM-SW"
      />
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import type { FormSubmitEvent } from "@nuxt/ui";
import { IconMap, IconMapPin } from "@tabler/icons-vue";
import { z } from "zod";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import { useWarehousesStore } from "@/store/warehouseStore";

const props = defineProps<{
  warehouse?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const store = useWarehousesStore();
const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);

const isEdit = computed(() => !!props.warehouse?.id);

const schema = z.object({
  name: z.string().trim().min(1, "Le nom de l'entrepôt est requis"),
  location: z.string().trim().min(1, "L'emplacement est requis"),
  region: z.string().trim().min(1, "La région est requise"),
});

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const emptyState = () => ({
  name: "",
  location: "",
  region: "",
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.warehouse],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      name: props.warehouse?.name ?? "",
      location: props.warehouse?.location ?? "",
      region: props.warehouse?.region ?? "",
    });
  },
  { immediate: true },
);

async function onSubmit(event: FormSubmitEvent<any>) {
  submitting.value = true;
  try {
    await store.createWarehouse(event.data, props.warehouse?.id);
    toast.add({
      title: isEdit.value
        ? t("warehouse.modifiedSuccess", { name: event.data.name })
        : t("warehouse.createdSuccess", { name: event.data.name }),
      color: "success",
      icon: "i-tabler-circle-check",
    });
    await store.fetchWarehouses();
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
