<script setup lang="ts">
interface Props {
  text: string;
  position?: "top" | "bottom" | "left" | "right";
}

const props = withDefaults(defineProps<Props>(), {
  position: "top",
});
</script>

<template>
  <UTooltip
    :text="props.text"
    :content="{ side: props.position }"
  >
    <span class="inline-flex">
      <slot />
    </span>
  </UTooltip>
</template>