<template>
  <UFormField :label="label" :name="name" :error="error" class="w-full">
    <USelectMenu
      v-model="selectModel"
      :items="safeItems"
      value-key="value"
      :placeholder="placeholder"
      :disabled="disabled"
      :loading="loading"
      :search-input="{
        placeholder: searchPlaceholder || 'Rechercher ou créer...',
        icon: 'i-tabler-search',
        loading,
      }"
      :create-item="creatable ? { when: 'always', position: 'bottom' } : false"
      :color="error ? 'error' : 'primary'"
      :highlight="!!error"
      :name="name"
      class="w-full"
      @create="(val: string) => emit('create', val)"
    />
  </UFormField>
</template>

<script setup lang="ts">
import { computed } from "vue";

export type SelectOption = {
  label: string;
  value: string;
};

const props = withDefaults(
  defineProps<{
    items: SelectOption[];
    label?: string;
    name: string;
    placeholder?: string;
    searchPlaceholder?: string;
    error?: string;
    disabled?: boolean;
    loading?: boolean;
    creatable?: boolean;
  }>(),
  {
    creatable: true,
    disabled: false,
    loading: false,
  },
);

const emit = defineEmits<{
  (e: "create", value: string): void;
}>();

const model = defineModel<string | undefined>();

const selectModel = computed({
  get: () => (model.value ? model.value : undefined),
  set: (value: string | undefined) => {
    model.value = value || undefined;
  },
});

const safeItems = computed<SelectOption[]>(() =>
  Array.isArray(props.items) ? props.items : [],
);
</script>
