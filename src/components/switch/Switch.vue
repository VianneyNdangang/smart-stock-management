<script setup lang="ts">
const model = defineModel<boolean>({ default: false });
defineProps<{
  activeIcon?: any;
  inactiveIcon?: any;
  name?: string;
}>();
</script>

<template>
  <USwitch
    v-model="model"
    :name="name"
    checked-icon="i-tabler-check"
    unchecked-icon="i-tabler-x"
  />
</template>
