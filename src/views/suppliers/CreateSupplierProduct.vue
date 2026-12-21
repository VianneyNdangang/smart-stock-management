<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('suppliers.editProduct') : t('suppliers.linkVariant')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-package-import'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="supplier-product-form"
    :ui="{ content: 'sm:max-w-xl' }"
  >
    <UForm
      id="supplier-product-form"
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <Combobox
        v-if="!isEdit"
        v-model="selectedProductId"
        endpoint="products/"
        option-label="name"
        option-value="id"
        name="product"
        :label="t('suppliers.form.product')"
        :placeholder="t('suppliers.form.productPlaceholder')"
      />

      <Select
        v-model="state.variant"
        name="variant"
        :label="t('suppliers.form.variant')"
        :options="variantOptions"
        :placeholder="t('suppliers.form.variantPlaceholder')"
      />

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          v-model="state.supplier_sku"
          type="text"
          name="supplier_sku"
          :label="t('suppliers.form.supplierSku')"
          :icon="IconTag"
          placeholder="Ex: SUP-SKU-001"
        />

        <Input
          v-model="state.unit_price"
          type="number"
          name="unit_price"
          :label="t('suppliers.form.unitPrice')"
          :icon="IconCurrencyDollar"
          placeholder="Ex: 25000"
        />

        <Input
          v-model="state.lead_time_days"
          type="number"
          name="lead_time_days"
          :label="t('suppliers.form.leadTime')"
          :icon="IconClock"
          placeholder="Ex: 7"
        />

        <Input
          v-model="state.min_order_quantity"
          type="number"
          name="min_order_quantity"
          :label="t('suppliers.form.minQty')"
          :icon="IconPackages"
          placeholder="Ex: 10"
        />
      </div>

      <div class="flex items-center justify-between py-1">
        <div>
          <p class="text-sm font-medium text-(--text-primary)">{{ t('suppliers.form.isPreferred') }}</p>
          <p class="text-xs text-(--text-muted)">
            {{ t('suppliers.form.isPreferredHint') }}
          </p>
        </div>
        <Switch v-model="state.is_preferred" name="is_preferred" />
      </div>
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import {
  IconClock,
  IconCurrencyDollar,
  IconPackages,
  IconTag,
} from "@tabler/icons-vue";
import { z } from "zod";
import Combobox from "@/components/combobox/Combobox.vue";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import Select from "@/components/select/Select.vue";
import Switch from "@/components/switch/Switch.vue";
import { apiClient } from "@/store/api";
import { useSupplierStore } from "@/store/supplierStore";

const props = defineProps<{
  supplierId: string;
  item?: any;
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
const selectedProductId = ref<string>("");
const variantOptions = ref<{ label: string; value: string }[]>([]);

const isEdit = computed(() => !!props.item?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const schema = z.object({
  variant: z.string().min(1, "Veuillez sélectionner un variant"),
  supplier_sku: z.string().optional(),
  unit_price: z.union([z.string(), z.number()]).refine(
    (v) => String(v).trim().length > 0,
    "Le prix unitaire est requis",
  ),
  lead_time_days: z.union([z.string(), z.number()]).optional(),
  min_order_quantity: z.union([z.string(), z.number()]).optional(),
  is_preferred: z.boolean(),
});

const emptyState = () => ({
  variant: "",
  supplier_sku: "",
  unit_price: "",
  lead_time_days: 0,
  min_order_quantity: 1,
  is_preferred: false,
});

const state = reactive(emptyState());

watch(selectedProductId, async (productId) => {
  if (!productId) {
    variantOptions.value = [];
    return;
  }
  try {
    const res = await apiClient.get(`/products/${productId}/variants/`, {
      params: { limit: 100 },
    });
    const list = res.data?.results ?? res.data ?? [];
    variantOptions.value = (Array.isArray(list) ? list : []).map((v: any) => ({
      label: `${v.name || v.sku} (${v.sku || "-"})`,
      value: String(v.id),
    }));
  } catch {
    variantOptions.value = [];
  }
});

watch(
  () => [props.isOpen, props.item],
  () => {
    if (!props.isOpen) return;
    selectedProductId.value = "";
    Object.assign(state, emptyState(), {
      variant: props.item?.variant ?? "",
      supplier_sku: props.item?.supplier_sku ?? "",
      unit_price: props.item?.unit_price != null ? String(props.item.unit_price) : "",
      lead_time_days: props.item?.lead_time_days ?? 0,
      min_order_quantity: props.item?.min_order_quantity ?? 1,
      is_preferred: props.item?.is_preferred ?? false,
    });
    if (props.item?.variant) {
      variantOptions.value = [
        {
          label: props.item?.supplier_sku || props.item.variant,
          value: String(props.item.variant),
        },
      ];
    }
  },
  { immediate: true },
);

async function onSubmit() {
  if (!props.supplierId) return;
  submitting.value = true;
  try {
    await store.saveSupplierProduct(
      props.supplierId,
      {
        variant: state.variant,
        supplier_sku: state.supplier_sku.trim(),
        unit_price: String(state.unit_price),
        lead_time_days: Number(state.lead_time_days || 0),
        min_order_quantity: Number(state.min_order_quantity || 1),
        is_preferred: state.is_preferred,
      },
      props.item?.id,
    );
    toast.add({
      title: isEdit.value
        ? "Produit fournisseur mis à jour"
        : "Variant associé au fournisseur",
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
