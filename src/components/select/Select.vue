<template>
  <UFormField :label="label" :name="name" :error="error" class="w-full">
    <USelect
      v-model="model"
      :name="name"
      :placeholder="placeholder"
      :items="options"
      value-key="value"
      :color="error ? 'error' : 'primary'"
      :highlight="!!error"
      class="w-full"
    />
  </UFormField>
</template>

<script setup lang="ts">
const model = defineModel<string | number | boolean>();

defineProps<{
  label?: string;
  name: string;
  placeholder?: string;
  error?: string;
  options: { label: string; value: string | number | boolean }[];
}>();
</script>