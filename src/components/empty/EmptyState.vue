<template>
  <UEmpty
    icon="i-tabler-mood-confuzed-filled"
    :title="props.title"
    :description="props.message"
    variant="naked"
    class="w-full min-h-full"
  />
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string;
  message?: string;
}>();
</script>
