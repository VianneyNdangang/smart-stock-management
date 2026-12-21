<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('suppliers.modify') : t('suppliers.new')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-truck-delivery'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="supplier-form"
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <UForm
      id="supplier-form"
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          v-model="state.name"
          type="text"
          name="name"
          :label="t('suppliers.form.name')"
          :icon="IconBuildingStore"
          placeholder="Ex: Tech Distribution SARL"
        />

        <Input
          v-model="state.contact_name"
          type="text"
          name="contact_name"
          :label="t('suppliers.form.contactName')"
          :icon="IconUser"
          placeholder="Ex: Jean Dupont"
        />

        <Input
          v-model="state.email"
          type="email"
          name="email"
          :label="t('suppliers.form.email')"
          :icon="IconMail"
          placeholder="contact@fournisseur.com"
        />

        <Input
          v-model="state.phone"
          type="tel"
          name="phone"
          :label="t('suppliers.form.phone')"
          :icon="IconPhone"
          placeholder="+237 6XX XXX XXX"
        />

        <Input
          v-model="state.city"
          type="text"
          name="city"
          :label="t('suppliers.form.city')"
          :icon="IconMapPin"
          placeholder="Ex: Douala"
        />

        <Input
          v-model="state.country"
          type="text"
          name="country"
          :label="t('suppliers.form.country')"
          :icon="IconWorld"
          placeholder="Ex: Cameroun"
        />
      </div>

      <Input
        v-model="state.tax_id"
        type="text"
        name="tax_id"
        :label="t('suppliers.form.taxId')"
        :icon="IconId"
        placeholder="Ex: M0123456789"
      />

      <Textarea
        v-model="state.address"
        name="address"
        :label="t('suppliers.form.address')"
        :placeholder="t('suppliers.form.address')"
      />

      <Textarea
        v-model="state.notes"
        name="notes"
        :label="t('suppliers.form.notes')"
        :placeholder="t('suppliers.form.notes')"
      />

      <div class="flex items-center justify-between py-1">
        <div>
          <p class="text-sm font-medium text-(--text-primary)">{{ t('suppliers.form.isActive') }}</p>
          <p class="text-xs text-(--text-muted)">
            {{ t('suppliers.form.isActiveHint') }}
          </p>
        </div>
        <Switch v-model="state.is_active" name="is_active" />
      </div>
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import {
  IconBuildingStore,
  IconId,
  IconMail,
  IconMapPin,
  IconPhone,
  IconUser,
  IconWorld,
} from "@tabler/icons-vue";
import { z } from "zod";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import Switch from "@/components/switch/Switch.vue";
import Textarea from "@/components/texterea/Textarea.vue";
import { useSupplierStore } from "@/store/supplierStore";

const props = defineProps<{
  supplier?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "saved"): void;
}>();

const store = useSupplierStore();
const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);

const isEdit = computed(() => !!props.supplier?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const schema = z.object({
  name: z.string().trim().min(1, "Le nom du fournisseur est requis"),
  contact_name: z.string().optional(),
  email: z.string().email("Email invalide").or(z.literal("")).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  tax_id: z.string().optional(),
  notes: z.string().optional(),
  is_active: z.boolean(),
});

const emptyState = () => ({
  name: "",
  contact_name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  country: "",
  tax_id: "",
  notes: "",
  is_active: true,
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.supplier],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      name: props.supplier?.name ?? "",
      contact_name: props.supplier?.contact_name ?? "",
      email: props.supplier?.email ?? "",
      phone: props.supplier?.phone ?? "",
      address: props.supplier?.address ?? "",
      city: props.supplier?.city ?? "",
      country: props.supplier?.country ?? "",
      tax_id: props.supplier?.tax_id ?? "",
      notes: props.supplier?.notes ?? "",
      is_active: props.supplier?.is_active ?? true,
    });
  },
  { immediate: true },
);

async function onSubmit() {
  submitting.value = true;
  try {
    await store.saveSupplier(
      {
        name: state.name.trim(),
        contact_name: state.contact_name.trim(),
        email: state.email.trim(),
        phone: state.phone.trim(),
        address: state.address.trim(),
        city: state.city.trim(),
        country: state.country.trim(),
        tax_id: state.tax_id.trim(),
        notes: state.notes.trim(),
        is_active: state.is_active,
      },
      props.supplier?.id,
    );
    toast.add({
      title: isEdit.value
        ? t("suppliers.form.updatedSuccess")
        : t("suppliers.form.createdSuccess"),
      color: "success",
      icon: "i-tabler-circle-check",
    });
    emit("saved");
    emit("close");
  } catch {
    toast.add({
      title: t("suppliers.form.saveError"),
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    submitting.value = false;
  }
}
</script>
