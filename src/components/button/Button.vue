<template>
  <UTooltip
    :text="props.label"
    :disabled="!props.label"
  >
    <UButton
      v-bind="$attrs"
      :name="props.name"
      :type="props.type"
      :form="props.form"
      :color="props.color"
      :variant="props.variant === 'primary' ? 'solid' : props.variant === 'secondary' ? 'outline' : 'ghost'"
      :loading="props.loading"
      :disabled="props.disabled"
      :icon="props.icon"
      :block="props.w === 'full'"
      :class="props.w && props.w !== 'full' ? `w-${props.w}` : undefined"
      @click="handleClick"
    >
      <span v-if="props.label" :class="props.responsif ? 'hidden md:flex' : 'flex'">{{ props.label }}</span>
    </UButton>
  </UTooltip>
</template>
<script setup lang="ts">
import type { ButtonProps } from "@nuxt/ui";

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
  label?: string;
  variant: "primary" | "secondary" | "ghost";
  color?: ButtonProps["color"];
  loading?: boolean;
  name: string;
  type: "submit" | "button";
  form?: string;
  icon?: any;
  disabled?: boolean;
  click?: () => any;
  w?: string;
  responsif?: boolean;
}>(), {
  color: "secondary",
  responsif: false,
});

const emit = defineEmits<{
  (e: "click", event: MouseEvent): void;
}>();

const handleClick = (event: MouseEvent) => {
  props.click?.();
  emit("click", event);
};
</script>
