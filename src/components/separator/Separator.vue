<template>
  <USeparator
    :size="props.size ?? 'xs'"
    class="w-full"
  />
</template>

<script setup lang="ts">
const props = defineProps<{
  size?: 'sm' | 'md' | 'lg';
}>();
</script>
