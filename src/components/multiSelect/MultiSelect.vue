<template>
  <UFormField :error="error" :name="name" class="w-full">
    <USelectMenu
      v-model="model"
      v-model:search-term="searchQuery"
      :items="displayedOptions"
      value-key="value"
      multiple
      clear
      :placeholder="placeholder"
      :search-input="{
        placeholder,
        icon: 'i-tabler-search',
        loading,
      }"
      :loading="loading"
      :ignore-filter="true"
      :color="error ? 'error' : 'primary'"
      :highlight="!!error"
      :name="name"
      class="w-full"
    >
      <template #empty>No results found</template>
    </USelectMenu>
  </UFormField>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { apiClient } from '@/store/api';

interface Option {
  label: string;
  value: string;
}

const props = withDefaults(defineProps<{
  modelValue: string[];
  url: string;
  name?: string;
  optionValue: string;
  optionLabel: string;
  placeholder?: string;
  error?: string;
  minSearchLength?: number;
}>(), {
  name: '',
  placeholder: 'Search...',
  error: '',
  minSearchLength: 1,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void;
}>();

const model = computed({
  get: () => props.modelValue,
  set: (value: string[]) => emit('update:modelValue', value),
});
const searchQuery = ref('');
const options = ref<Option[]>([]);
const selectedOptions = ref<Option[]>([]);
const loading = ref(false);
let timeoutId: ReturnType<typeof setTimeout> | undefined;
let requestSequence = 0;

const displayedOptions = computed(() => {
  const missingSelections = selectedOptions.value.filter(
    (selected) => !options.value.some((option) => option.value === selected.value),
  );
  return [...missingSelections, ...options.value];
});

watch([model, options], () => {
  selectedOptions.value = model.value.flatMap((id) => {
    const option = options.value.find((candidate) => candidate.value === id)
      ?? selectedOptions.value.find((candidate) => candidate.value === id);
    return option ? [option] : [];
  });
});

watch(searchQuery, (query) => {
  if (timeoutId) clearTimeout(timeoutId);
  const search = query.trim();

  if (search.length < props.minSearchLength) {
    options.value = [];
    loading.value = false;
    return;
  }

  loading.value = true;
  timeoutId = setTimeout(async () => {
    const currentRequest = ++requestSequence;
    try {
      const response = await apiClient.get(`/${props.url}`, { params: { search } });
      if (currentRequest !== requestSequence) return;
      options.value = (response.data?.results ?? response.data?.items ?? []).map((item: any) => ({
        label: String(item[props.optionLabel] ?? ''),
        value: String(item[props.optionValue]),
      }));
    } catch {
      if (currentRequest === requestSequence) options.value = [];
    } finally {
      if (currentRequest === requestSequence) loading.value = false;
    }
  }, 400);
});

onUnmounted(() => {
  if (timeoutId) clearTimeout(timeoutId);
});
</script>