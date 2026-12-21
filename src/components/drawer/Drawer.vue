

<template>
  <USlideover
    :open="props.isOpen"
    :side="side"
    :close="false"
    :dismissible="true"
    @update:open="(open: boolean) => !open && emit('close')"
  >
    <template #content>
      <div class="relative h-full overflow-y-auto bg-(--surface)">
        <UButton
          name="close"
          type="button"
          color="neutral"
          variant="ghost"
          icon="i-tabler-x"
          aria-label="Close panel"
          class="absolute right-4 top-4 z-10"
          @click="emit('close')"
        />
        <slot />
      </div>
    </template>
  </USlideover>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  isOpen: boolean;
  placement: "top" | "bottom" | "start" | "end";
  w?: string;
  h?: string;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const side = computed(() => ({
  start: "left",
  end: "right",
  top: "top",
  bottom: "bottom",
})[props.placement] as "left" | "right" | "top" | "bottom");
</script>