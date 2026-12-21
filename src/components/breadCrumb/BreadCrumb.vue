<template>
  <UBreadcrumb :items="breadcrumbItems" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { BreadcrumbItem } from "@nuxt/ui";

const props = defineProps<{
  items: any[];
}>();

const breadcrumbItems = computed<BreadcrumbItem[]>(() =>
  props.items.map((item) => ({
    label: item.label,
    to: item.path || undefined,
  })),
);
</script>