<template>
  <UBadge
    :color="badgeColors[props.type] ?? 'neutral'"
    variant="soft"
    size="sm"
    class="whitespace-nowrap"
  >
    {{ props.message }}
  </UBadge>
</template>

<script setup lang="ts">
const props = defineProps<{
  message: string | number;
  type: "danger" | "success" | "primary" | "warning" | string;
}>();

const badgeColors: Record<string, 'error' | 'success' | 'primary' | 'warning' | 'neutral'> = {
  danger: 'error',
  success: 'success',
  primary: 'primary',
  warning: 'warning',
};
</script>