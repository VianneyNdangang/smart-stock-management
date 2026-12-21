<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('inventorySessions.modify') : t('inventorySessions.createTitle')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-clipboard-check'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="inventory-session-form"
    :ui="{ content: 'sm:max-w-lg' }"
  >
    <UForm
      id="inventory-session-form"
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <Combobox
        v-model="state.warehouse"
        endpoint="warehouses/"
        option-label="name"
        option-value="id"
        name="warehouse"
        :label="t('menu.warehouse')"
        :placeholder="t('inventorySessions.form.warehousePlaceholder')"
      />

      <Textarea
        v-model="state.notes"
        name="notes"
        :label="t('inventorySessions.form.notes')"
        :placeholder="t('inventorySessions.form.notesPlaceholder')"
      />
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import { z } from "zod";
import Combobox from "@/components/combobox/Combobox.vue";
import Modal from "@/components/molecules/Modal.vue";
import Textarea from "@/components/texterea/Textarea.vue";
import { useInventorySessionStore } from "@/store/inventorySessionStore";

const props = defineProps<{
  session?: any;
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

const isEdit = computed(() => !!props.session?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const schema = z.object({
  warehouse: z.string().min(1, "Veuillez sélectionner un entrepôt"),
  notes: z.string().optional(),
});

const emptyState = () => ({
  warehouse: "",
  notes: "",
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.session],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      warehouse: props.session?.warehouse ?? "",
      notes: props.session?.notes ?? "",
    });
  },
  { immediate: true },
);

async function onSubmit() {
  submitting.value = true;
  try {
    await store.saveSession(
      {
        warehouse: state.warehouse,
        notes: state.notes.trim(),
      },
      props.session?.id,
    );
    toast.add({
      title: isEdit.value
        ? "Session d'inventaire mise à jour"
        : "Session d'inventaire créée",
      color: "success",
      icon: "i-tabler-circle-check",
    });
    emit("saved");
    emit("close");
  } catch {
    toast.add({
      title: "Échec de l'enregistrement de la session",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    submitting.value = false;
  }
}
</script>
