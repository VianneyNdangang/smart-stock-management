<template>
  <UFieldGroup :class="props.w ? `w-${props.w}` : 'w-full'">
    <UInput
      v-model="inputModel"
      :name="props.name"
      :placeholder="props.placeholder"
      :icon="props.icon"
      class="w-full"
      @input="props.onInput"
      @keydown.enter.prevent="props.click?.()"
    />
    <UButton
      name="action"
      type="button"
      color="secondary"
      variant="solid"
      :loading="props.loading"
      :disabled="props.loading"
      :icon="props.buttonIcon"
      :label="props.label"
      @click="props.click"
    />
  </UFieldGroup>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const model = defineModel<string | null>();
const props = defineProps<{
  icon?: string;
  buttonIcon?: string;
  label?: string;
  placeholder: string;
  loading?: boolean;
  name?: string;
  click?: () => any;
  w?: string;
  onInput?: (event: Event) => void;
}>();

const inputModel = computed({
  get: () => model.value ?? '',
  set: (val: string) => {
    model.value = val;
  },
});
</script>