<template>
  <Modal
    v-model="open"
    :title="isEdit ? t('categoryForm.modify') : t('categoryForm.new')"
    :icon="isEdit ? 'i-tabler-edit' : 'i-tabler-folder-plus'"
    :confirm-label="isEdit ? t('form.update') : t('form.create')"
    :confirm-loading="submitting"
    form-id="category-form"
    :ui="{ content: 'sm:max-w-lg' }"
  >
    <UForm
      id="category-form"
      :schema="createCategorySchema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <div
        v-if="!isEdit"
        class="flex items-center justify-between py-1"
      >
        <span class="text-sm font-medium text-(--text-primary)">
          {{ t('categoryForm.level2') }}
        </span>
        <Switch v-model="state.isLevel2" name="isLevel2" />
      </div>

      <Combobox
        v-if="state.isLevel2"
        endpoint="categories"
        optionLabel="name"
        optionValue="id"
        v-model="state.parentId"
        name="parentId"
        :label="t('categoryForm.parent')"
        :placeholder="t('categoryForm.parentPlaceholder')"
      />

      <Input
        v-model="state.name"
        type="text"
        name="name"
        :label="t('categoryForm.name')"
        placeholder="Ex: Électronique"
      />

      <Textarea
        v-model="state.description"
        name="description"
        :label="t('categoryForm.description')"
        :placeholder="t('categoryForm.descriptionPlaceholder')"
      />
    </UForm>
  </Modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useToast } from "@nuxt/ui/composables";
import type { FormSubmitEvent } from "@nuxt/ui";
import Input from "@/components/input/Input.vue";
import Modal from "@/components/molecules/Modal.vue";
import Combobox from "@/components/combobox/Combobox.vue";
import Switch from "@/components/switch/Switch.vue";
import Textarea from "@/components/texterea/Textarea.vue";
import { usecategoriesStore } from "@/store/categoryStore";
import { createCategorySchema } from "@/handler/categoriesHandler.ts";

const props = defineProps<{
  category?: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const store = usecategoriesStore();
const toast = useToast();
const { t } = useI18n();
const submitting = ref(false);

const isEdit = computed(() => !!props.category?.id);

const open = computed({
  get: () => props.isOpen,
  set: (value: boolean) => {
    if (!value) emit("close");
  },
});

const emptyState = () => ({
  name: "",
  description: "",
  parentId: "",
  isLevel2: false,
});

const state = reactive(emptyState());

watch(
  () => [props.isOpen, props.category],
  () => {
    if (!props.isOpen) return;
    Object.assign(state, emptyState(), {
      name: props.category?.name ?? "",
      description: props.category?.description ?? "",
      parentId:
        props.category?.level === 2
          ? (props.category?.parentId ?? props.category?.parent?.id ?? "")
          : "",
      isLevel2: props.category?.level === 2,
    });
  },
  { immediate: true },
);

async function onSubmit(event: FormSubmitEvent<any>) {
  submitting.value = true;
  const payload = event.data.isLevel2
    ? {
        name: event.data.name,
        description: event.data.description,
        parent_id: event.data.parentId,
      }
    : {
        name: event.data.name,
        description: event.data.description,
      };

  try {
    await store.createCategory(payload, props.category?.id);
    toast.add({
      title: isEdit.value
        ? `La catégorie ${payload.name} a été modifiée`
        : `La catégorie ${payload.name} a été créée`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
    await store.fetchCategories(1);
    emit("close");
  } catch {
    toast.add({
      title: "Une erreur est survenue lors de l'opération",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    submitting.value = false;
  }
}
</script>
