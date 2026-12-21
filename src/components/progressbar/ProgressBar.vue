<template>
  <div class="flex items-center gap-3 w-full">
    <span class="text-sm font-medium min-w-10 text-right" :class="textColor">
      {{ percentage }}%
    </span>
    <UProgress
      :model-value="percentage"
      :max="100"
      :color="progressColor"
      size="md"
      class="flex-1"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    percentage: number;
  }>(),
  {
    percentage: 0,
  },
);

const percentage = computed(() =>
  Math.min(100, Math.max(0, props.percentage)),
);

const progressColor = computed<"error" | "warning" | "success">(() => {
  if (percentage.value <= 30) return "error";
  if (percentage.value <= 70) return "warning";
  return "success";
});

const textColor = computed(() => {
  if (percentage.value <= 30) return "text-(--danger)";
  if (percentage.value <= 70) return "text-(--warning)";
  return "text-(--success)";
});
</script>