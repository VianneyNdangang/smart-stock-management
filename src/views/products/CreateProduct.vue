<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('products.modify') : t('products.new')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-package-import'"
    :confirm-label="
      isEdit ? t('products.form.modifyButton') : t('products.form.createButton')
    "
    :confirm-loading="submitting"
    form-id="product-form"
    :ui="{ content: 'sm:max-w-2xl' }"
  >
    <UForm
      id="product-form"
      :schema="createProductSchema"
      :state="state"
      class="space-y-5"
      @submit="onSubmit"
    >
      <Input
        v-model="state.name"
        type="text"
        name="name"
        :label="t('products.form.name')"
        :placeholder="t('products.form.name')"
      />

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Combobox
          endpoint="brands"
          optionLabel="brandName"
          optionValue="id"
          v-model="state.brandId"
          name="brandId"
          :label="t('products.columns.brand')"
          placeholder="Sélectionnez une marque"
        />

        <Combobox
          endpoint="categories"
          optionLabel="name"
          optionValue="id"
          v-model="state.categoryId"
          name="categoryId"
          :label="t('products.columns.category')"
          placeholder="Sélectionnez une catégorie"
        />
      </div>

      <div class="flex items-center justify-between py-1">
        <span
          class="text-sm font-medium"
          :class="state.perishable ? 'text-(--success)' : 'text-(--text-primary)'"
        >
          {{
            state.perishable
              ? t("products.form.perishable")
              : t("products.form.perishableSwitch")
          }}
        </span>
        <Switch v-model="state.perishable" name="perishable" />
      </div>

      <Input
        v-model="state.imageUrl"
        type="image"
        name="imageUrl"
        :label="t('products.form.photo')"
      />

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Textarea
          v-model="state.specification"
          name="specification"
          :label="t('products.form.specification')"
          :placeholder="t('products.form.specification')"
        />

        <Textarea
          v-model="state.description"
          name="description"
          :label="t('products.form.description')"
          :placeholder="t('products.form.description')"
        />
      </div>
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import type { FormSubmitEvent } from "@nuxt/ui";
import Modal from "@/components/molecules/Modal.vue";
import Input from "@/components/input/Input.vue";
import Combobox from "@/components/combobox/Combobox.vue";
import Switch from "@/components/switch/Switch.vue";
import Textarea from "@/components/texterea/Textarea.vue";
import { useproductStore } from "@/store/productsStore";
import { createProductSchema } from "@/handler/productsHandler";

const props = defineProps<{
  product?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const store = useproductStore();
const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);

const isEdit = computed(() => !!props.product?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const emptyState = () => ({
  name: "",
  description: "",
  specification: "",
  perishable: false,
  imageUrl: undefined as File | undefined,
  categoryId: "",
  brandId: "",
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.product],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      name: props.product?.name ?? "",
      description: props.product?.description ?? "",
      specification: props.product?.specification ?? "",
      perishable: props.product?.is_perishable ?? props.product?.perishable ?? false,
      imageUrl: props.product?.imageUrl instanceof File ? props.product.imageUrl : undefined,
      categoryId: props.product?.categoryId ?? props.product?.category?.id ?? "",
      brandId: props.product?.brandId ?? props.product?.brand?.id ?? "",
    });
  },
  { immediate: true },
);

async function onSubmit(event: FormSubmitEvent<any>) {
  submitting.value = true;
  try {
    await store.createProducts(event.data, props.product?.id);
    toast.add({
      title: isEdit.value
        ? t("products.modifiedSuccess", { name: event.data.name })
        : t("products.createdSuccess", { name: event.data.name }),
      color: "success",
      icon: "i-tabler-circle-check",
    });
    await store.fetchProducts(1);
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
