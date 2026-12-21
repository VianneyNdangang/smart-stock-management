<script setup lang="ts">
import { useToastStore } from "@/store/toastStore";
import { computed } from "vue";

const store = useToastStore();
const props = defineProps<{
  id: number;
  title: string;
  description?: string;
  type: "success" | "danger" | "warning" | "info";
}>();

const close = () => {
  store.remove(props.id);
};
const alertConfig = computed(() => ({
  success: { color: "success" as const, icon: "i-tabler-circle-check" },
  danger: { color: "error" as const, icon: "i-tabler-circle-x" },
  warning: { color: "warning" as const, icon: "i-tabler-alert-triangle" },
  info: { color: "info" as const, icon: "i-tabler-info-circle" },
})[props.type]);
</script>

<template>
  <UAlert
    :title="title"
    :description="description"
    :color="alertConfig.color"
    :icon="alertConfig.icon"
    variant="subtle"
    close
    class="w-full max-w-96 shadow-lg"
    @update:open="(open: boolean) => !open && close()"
  />
</template>