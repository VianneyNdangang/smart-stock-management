<template>
  <UAlert
    v-if="props.message"
    :title="props.title"
    :description="props.message"
    :color="alertConfig.color"
    :icon="alertConfig.icon"
    variant="subtle"
    :close="props.closable"
    class="w-full"
    @update:open="(open: boolean) => !open && close()"
  />
</template>

<script setup lang="ts">
import { computed } from "vue";

type MessageType = "success" | "danger" | "warning" | "info";

const props = withDefaults(
  defineProps<{
    message?: string;
    title?: string;
    type?: MessageType;
    closable?: boolean;
  }>(),
  {
    type: "info",
    closable: false,
  },
);

const emit = defineEmits<{
  close: [];
}>();

const alertConfig = computed(
  () =>
    ({
      success: { color: "success" as const, icon: "i-tabler-circle-check" },
      danger: { color: "error" as const, icon: "i-tabler-circle-x" },
      warning: { color: "warning" as const, icon: "i-tabler-alert-triangle" },
      info: { color: "info" as const, icon: "i-tabler-info-circle" },
    })[props.type],
);

const close = () => {
  emit("close");
};
</script>
