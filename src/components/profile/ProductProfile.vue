<template>
  <UAvatar
    :src="props.src || '/images/glotelho.webp'"
    alt="Produit"
    size="xl"
    :ui="{
      root: 'rounded border border-(--border) shrink-0',
      image: 'object-cover rounded',
    }"
  />
</template>

<script setup lang="ts">
const props = defineProps<{
  src?: string | null;
  h?: string;
}>();
</script>