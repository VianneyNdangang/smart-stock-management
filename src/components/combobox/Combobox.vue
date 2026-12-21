<template>
  <UFormField :label="label" :name="name" :error="error" class="w-full">
    <USelectMenu
      v-model="model"
      v-model:search-term="searchQuery"
      :items="displayedOptions"
      value-key="value"
      :placeholder="placeholder"
      :search-input="{
        placeholder: placeholder || 'Search...',
        icon: 'i-tabler-search',
        loading,
      }"
      :loading="loading"
      :ignore-filter="true"
      :color="error ? 'error' : 'primary'"
      :highlight="!!error"
      :name="name"
      class="w-full"
    />
  </UFormField>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { apiClient } from '@/store/api.ts';

type Option = { label: string; value: string | number };

const props = defineProps<{
  endpoint: string;
  optionValue: string;
  optionLabel: string;
  placeholder?: string;
  label?: string;
  error?: string;
  name: string;
}>();

const model = defineModel<string | number>();
const searchQuery = ref('');
const options = ref<Option[]>([]);
const selectedOption = ref<Option>();
const loading = ref(false);
let timeoutId: ReturnType<typeof setTimeout> | undefined;
let requestSequence = 0;

const displayedOptions = computed(() => {
  if (
    selectedOption.value &&
    !options.value.some((option) => option.value === selectedOption.value?.value)
  ) {
    return [selectedOption.value, ...options.value];
  }

  return options.value;
});

watch([model, options], () => {
  const selected = options.value.find((option) => option.value === model.value);
  if (selected) selectedOption.value = selected;
});

watch(searchQuery, (query) => {
  if (timeoutId) clearTimeout(timeoutId);

  const search = query.trim();
  if (!search) {
    options.value = selectedOption.value ? [selectedOption.value] : [];
    loading.value = false;
    return;
  }

  loading.value = true;
  timeoutId = setTimeout(async () => {
    const currentRequest = ++requestSequence;
    try {
      const response = await apiClient.get(`/${props.endpoint}`, {
        params: { search },
      });
      if (currentRequest !== requestSequence) return;

      options.value = (response.data?.results ?? response.data?.items ?? []).map((item: any) => ({
        label: String(item[props.optionLabel] ?? ''),
        value: item[props.optionValue],
      }));
    } finally {
      if (currentRequest === requestSequence) loading.value = false;
    }
  }, 300);
});

onUnmounted(() => {
  if (timeoutId) clearTimeout(timeoutId);
});
</script>