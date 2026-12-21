<template>
  <div class="mt-5 flex w-full flex-col items-center justify-between gap-3 md:flex-row">
    <p class="text-sm text-(--text-muted)">
      Page {{ props.page }} sur {{ props.totalPages }}
    </p>
    <UPagination
      :page="props.page"
      :total="props.totalPages"
      :items-per-page="1"
      :sibling-count="1"
      show-edges
      @update:page="emit('changePage', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import type { paginationProps } from "./type.ts";

const props = withDefaults(defineProps<paginationProps>(), {
  page: 1,
  totalPages: 1,
  hasNext: false,
  hasPrev: false,
});

const emit = defineEmits<{
  (e: "changePage", page: number): void;
}>();
</script>
