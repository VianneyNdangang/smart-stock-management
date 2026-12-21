<template>
  <UCheckbox
    v-model="model"
    :label="label"
    :name="name"
    :color="error ? 'error' : 'primary'"
    :highlight="!!error"
    @change="change"
  />
</template>

<script setup lang="ts">
const model = defineModel<boolean>({ default: false });
const { label, name, error, change } = defineProps<{
  label?: string;
  name?: string;
  error?: string;
  change?: () => any;
}>();
</script>