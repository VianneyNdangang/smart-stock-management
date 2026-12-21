<template>
  <div
    class="flex justify-center items-center w-full h-full whitespace-nowrap"
    :class="props.size === 'sm' ? 'gap-1' : 'gap-2'"
  >
    <UIcon
      name="i-tabler-loader-2"
      class="animate-spin text-(--secondary)"
      :class="props.size === 'sm' ? 'size-5' : props.size === 'md' ? 'size-10' : 'size-16'"
    />
    <p :class="props.responsif ? 'hidden md:flex' : 'flex'">Loading . . .</p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  size: 'sm' | 'md' | 'lg';
  responsif?: boolean;
}>();
</script>