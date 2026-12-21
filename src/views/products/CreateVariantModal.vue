<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('variants.modify') : t('variants.new')"
    :description="
      isEdit
        ? `Modifier les informations du variant ${props.variant?.name ?? ''}`
        : 'Ajouter un nouveau variant à ce produit'
    "
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-versions'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="variant-form"
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <UForm
      id="variant-form"
      :schema="schema"
      :state="state"
      class="space-y-5"
      @submit="onSubmit"
    >
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          v-model="state.name"
          type="text"
          name="name"
          :label="t('variants.form.name')"
          placeholder="Ex: Noir - 128 Go"
        />

        <Input
          v-model="state.sku"
          type="text"
          name="sku"
          :label="t('variants.form.sku')"
          :icon="IconTag"
          placeholder="Ex: IPH15-BLK-128"
        />

        <Input
          v-model="state.price"
          type="number"
          name="price"
          :label="t('variants.form.price')"
          :icon="IconCurrencyDollar"
          placeholder="Ex: 550000"
        />

        <Input
          v-model="state.barcode"
          type="text"
          name="barcode"
          :label="t('variants.form.barcode')"
          :icon="IconBarcode"
          placeholder="Ex: 1234567890123"
        />
      </div>

      <div class="flex items-center justify-between py-1">
        <div>
          <p class="text-sm font-medium text-(--text-primary)">{{ t('variants.form.isActive') }}</p>
          <p class="text-xs text-(--text-muted)">
            {{ t('variants.form.isActiveHint') }}
          </p>
        </div>
        <Switch v-model="state.is_active" name="is_active" />
      </div>

      <Separator />

      <!-- Attributs -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wider text-(--secondary)">
            {{ t('variants.form.attributes') }} ({{ state.attribute_values.length }})
          </p>
          <Button
            type="button"
            name="add-attribute"
            variant="ghost"
            color="secondary"
            size="xs"
            icon="i-tabler-plus"
            :label="t('variants.form.addAttribute')"
            @click="addAttribute"
          />
        </div>

        <div
          v-if="state.attribute_values.length > 0"
          class="max-h-60 divide-y divide-(--border) overflow-y-auto pr-1"
        >
          <div
            v-for="(attr, idx) in state.attribute_values"
            :key="idx"
            class="flex flex-col gap-3 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-end"
          >
            <CreatableSelect
              :model-value="attr.attributeId"
              :items="attributeItems"
              :name="`attribute_values.${idx}.attribute`"
              :label="t('variants.form.attribute')"
              :placeholder="t('variants.form.selectOrCreate')"
              :search-placeholder="t('variants.form.searchAttr')"
              :loading="loadingAttributes || creatingAttributeIndex === idx"
              class="flex-1"
              @update:model-value="(val) => onSelectAttribute(idx, val)"
              @create="(name) => onCreateAttribute(idx, name)"
            />

            <CreatableSelect
              v-model="attr.value"
              :items="getValueItems(attr.attributeId, attr.value)"
              :name="`attribute_values.${idx}.value`"
              :label="t('variants.form.value')"
              :disabled="!attr.attributeId"
              :loading="loadingAttributes || creatingValueIndex === idx"
              :placeholder="
                attr.attributeId
                  ? t('variants.form.selectOrCreate')
                  : t('variants.form.selectAttrFirst')
              "
              :search-placeholder="t('variants.form.searchValue')"
              class="flex-1"
              @create="(val) => onCreateAttributeValue(idx, val)"
            />

            <Button
              type="button"
              :name="`remove-attribute-${idx}`"
              variant="ghost"
              color="error"
              size="sm"
              icon="i-tabler-trash"
              aria-label="Supprimer l'attribut"
              @click="removeAttribute(idx)"
            />
          </div>
        </div>
        <p v-else class="text-xs text-(--text-muted)">
          {{ t('variants.form.noAttributes') }}
        </p>
      </div>
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import { IconBarcode, IconCurrencyDollar, IconTag } from "@tabler/icons-vue";
import { z } from "zod";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import CreatableSelect from "@/components/select/CreatableSelect.vue";
import Separator from "@/components/separator/Separator.vue";
import Switch from "@/components/switch/Switch.vue";
import { apiClient } from "@/store/api";

const props = defineProps<{
  productId: string;
  variant?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "saved"): void;
}>();

const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);
const loadingAttributes = ref(false);
const creatingAttributeIndex = ref<number | null>(null);
const creatingValueIndex = ref<number | null>(null);

type DbAttribute = { id: string; name: string };
type DbAttributeValue = { id: string; attribute: string; value: string };
type AttributeRow = {
  attributeId: string | undefined;
  attribute: string;
  value: string | undefined;
};

const dbAttributes = ref<DbAttribute[]>([]);
const dbAttributeValues = ref<DbAttributeValue[]>([]);

const isEdit = computed(() => !!props.variant?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const schema = z.object({
  name: z.string().trim().min(1, "Le nom du variant est requis"),
  sku: z.string().trim().min(1, "Le SKU est requis"),
  price: z.union([z.string(), z.number()]).optional(),
  barcode: z.string().optional(),
  is_active: z.boolean(),
});

const emptyState = () => ({
  name: "",
  sku: "",
  price: "",
  barcode: "",
  is_active: true,
  attribute_values: [] as AttributeRow[],
});

const state = reactive(emptyState());

const attributeItems = computed(() =>
  (Array.isArray(dbAttributes.value) ? dbAttributes.value : [])
    .filter((attr) => attr?.id && attr?.name)
    .map((attr) => ({
      label: String(attr.name),
      value: String(attr.id),
    })),
);

const getValueItems = (attributeId?: string, currentValue?: string) => {
  const list = Array.isArray(dbAttributeValues.value) ? dbAttributeValues.value : [];
  const items = list
    .filter((v) => v?.attribute === attributeId && v?.value)
    .map((v) => ({ label: String(v.value), value: String(v.value) }));

  if (
    currentValue &&
    !items.some((item) => item.value.toLowerCase() === currentValue.toLowerCase())
  ) {
    items.unshift({ label: currentValue, value: currentValue });
  }
  return items;
};

const syncAttributeIds = () => {
  state.attribute_values.forEach((row) => {
    if (!row.attributeId && row.attribute) {
      const match = dbAttributes.value.find(
        (a) => a.name.toLowerCase() === row.attribute.toLowerCase(),
      );
      if (match) row.attributeId = match.id;
    }
  });
};

const loadAttributeCatalog = async () => {
  loadingAttributes.value = true;
  try {
    const [attrRes, valRes] = await Promise.all([
      apiClient.get("/products/attributes/", { params: { limit: 200 } }),
      apiClient.get("/products/attribute-values/", { params: { limit: 500 } }),
    ]);
    const rawAttrs = attrRes.data?.results ?? attrRes.data?.items ?? attrRes.data;
    const rawVals = valRes.data?.results ?? valRes.data?.items ?? valRes.data;
    dbAttributes.value = Array.isArray(rawAttrs) ? rawAttrs : [];
    dbAttributeValues.value = Array.isArray(rawVals) ? rawVals : [];
    syncAttributeIds();
  } catch {
    toast.add({
      title: "Impossible de charger les attributs",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    loadingAttributes.value = false;
  }
};

watch(
  () => [props.isOpen, props.variant],
  () => {
    if (!props.isOpen) return;
    const rawAttrs = props.variant?.attributes ?? props.variant?.attribute_values ?? [];
    Object.assign(state, emptyState(), {
      name: props.variant?.name ?? "",
      sku: props.variant?.sku ?? "",
      price: props.variant?.price != null ? String(props.variant.price) : "",
      barcode: props.variant?.barcode ?? "",
      is_active: props.variant?.is_active ?? true,
      attribute_values: (Array.isArray(rawAttrs) ? rawAttrs : []).map((a: any) => ({
        attributeId: undefined,
        attribute: String(a?.attribute ?? ""),
        value: a?.value ? String(a.value) : undefined,
      })),
    });
    void loadAttributeCatalog();
  },
  { immediate: true },
);

const addAttribute = () => {
  state.attribute_values.push({
    attributeId: undefined,
    attribute: "",
    value: undefined,
  });
};

const removeAttribute = (index: number) => {
  state.attribute_values.splice(index, 1);
};

const onSelectAttribute = (index: number, selectedId: unknown) => {
  const row = state.attribute_values[index];
  if (!row || typeof selectedId !== "string") return;
  const found = dbAttributes.value.find((a) => a.id === selectedId);
  if (!found) return;
  if (row.attributeId !== found.id) {
    row.value = undefined;
  }
  row.attributeId = found.id;
  row.attribute = found.name;
};

const onCreateAttribute = async (index: number, rawName: string) => {
  const name = rawName.trim();
  const row = state.attribute_values[index];
  if (!name || !row) return;

  const existing = dbAttributes.value.find(
    (a) => a.name.toLowerCase() === name.toLowerCase(),
  );
  if (existing) {
    onSelectAttribute(index, existing.id);
    return;
  }

  creatingAttributeIndex.value = index;
  try {
    const res = await apiClient.post("/products/attributes/", { name });
    const created: DbAttribute = res.data;
    dbAttributes.value.push(created);
    row.attributeId = created.id;
    row.attribute = created.name;
    row.value = undefined;
    toast.add({
      title: `Attribut « ${created.name} » créé`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
  } catch {
    toast.add({
      title: `Impossible de créer l'attribut « ${name} »`,
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    creatingAttributeIndex.value = null;
  }
};

const onCreateAttributeValue = async (index: number, rawValue: string) => {
  const value = rawValue.trim();
  const row = state.attribute_values[index];
  if (!value || !row?.attributeId) return;

  const existing = dbAttributeValues.value.find(
    (v) =>
      v.attribute === row.attributeId &&
      v.value.toLowerCase() === value.toLowerCase(),
  );
  if (existing) {
    row.value = existing.value;
    return;
  }

  creatingValueIndex.value = index;
  try {
    const res = await apiClient.post("/products/attribute-values/", {
      attribute: row.attributeId,
      value,
    });
    const created: DbAttributeValue = res.data;
    dbAttributeValues.value.push(created);
    row.value = created.value;
    toast.add({
      title: `Valeur « ${created.value} » ajoutée`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
  } catch {
    toast.add({
      title: `Impossible de créer la valeur « ${value} »`,
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    creatingValueIndex.value = null;
  }
};

async function onSubmit() {
  if (!props.productId) return;
  submitting.value = true;
  const payload = {
    name: state.name.trim(),
    sku: state.sku.trim(),
    price: state.price !== "" ? String(state.price) : undefined,
    barcode: state.barcode?.trim() || undefined,
    is_active: state.is_active,
    attribute_values: state.attribute_values
      .filter((a) => a.attribute.trim() && a.value?.trim())
      .map(({ attribute, value }) => ({
        attribute: attribute.trim(),
        value: value!.trim(),
      })),
  };

  try {
    await apiClient({
      method: isEdit.value ? "PATCH" : "POST",
      url: isEdit.value
        ? `/products/${props.productId}/variants/${props.variant.id}/`
        : `/products/${props.productId}/variants/`,
      data: payload,
    });
    toast.add({
      title: isEdit.value
        ? `Le variant ${payload.name} a été mis à jour`
        : `Le variant ${payload.name} a été créé`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
    emit("saved");
    emit("close");
  } catch {
    toast.add({
      title: "Échec de l'opération sur le variant",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    submitting.value = false;
  }
}
</script>
