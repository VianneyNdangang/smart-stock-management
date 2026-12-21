<template>
  <UFormField :label="props.label" :name="props.name" :error="props.error" class="w-full">
    <UTextarea
      v-model="model"
      :id="props.name"
      :name="props.name"
      :placeholder="props.placeholder"
      :color="props.error ? 'error' : 'primary'"
      :highlight="!!props.error"
      class="w-full"
    >
      <template v-if="props.icon" #leading>
        <component :is="props.icon" class="size-4 text-muted" />
      </template>
    </UTextarea>
  </UFormField>
</template>

<script setup lang="ts">
const model = defineModel<string>();
const props = defineProps<{
  label?: string;
  name: string;
  placeholder?: string;
  error?: string;
  icon?: any;
}>();
</script>
