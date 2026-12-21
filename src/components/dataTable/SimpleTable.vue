<template>
  <UTable
    :data="safeData"
    :columns="columns"
    :loading="loading"
    loading-color="secondary"
    :meta="tableMeta"
    :ui="{
      thead: 'border-b border-(--border)',
      th: 'px-3 py-2.5 text-xs uppercase tracking-wider text-(--text-muted)',
      td: 'px-3 py-2.5 text-sm',
      tbody: 'divide-y divide-(--border)',
    }"
    @select="onRowSelect"
  >
    <template
      v-for="slotName in cellSlotNames"
      :key="slotName"
      #[slotName]="slotProps"
    >
      <slot :name="slotName" v-bind="slotProps" />
    </template>

    <template #empty>
      <slot name="empty">
        <EmptyState :title="emptyTitle" :message="emptyMessage" />
      </slot>
    </template>
  </UTable>
</template>

<script setup lang="ts">
import { computed, useSlots } from "vue";
import type { TableColumn } from "@nuxt/ui";
import EmptyState from "@/components/empty/EmptyState.vue";

const props = withDefaults(
  defineProps<{
    data: any[];
    columns: TableColumn<any>[];
    selectedIndex?: number;
    loading?: boolean;
    selectable?: boolean;
    emptyTitle?: string;
    emptyMessage?: string;
  }>(),
  {
    selectedIndex: -1,
    loading: false,
    selectable: true,
    emptyTitle: "Aucune donnée",
    emptyMessage: "Aucun élément à afficher.",
  },
);

const emit = defineEmits<{
  (e: "select", index: number, row: any): void;
}>();

const slots = useSlots();

const onRowSelect = (_e: Event, row: { index: number; original: any }) => {
  if (props.selectable) {
    emit("select", row.index, row.original);
  }
};

const safeData = computed(() => (Array.isArray(props.data) ? props.data : []));

const cellSlotNames = computed(() =>
  Object.keys(slots).filter((name) => name.endsWith("-cell")),
);

const tableMeta = computed(() => ({
  class: {
    tr: (row: { index: number }) =>
      [
        props.selectable
          ? "cursor-pointer transition-colors hover:bg-(--hover)"
          : "transition-colors hover:bg-(--hover)",
        props.selectable && row.index === props.selectedIndex
          ? "bg-(--primary)/5"
          : "",
      ]
        .filter(Boolean)
        .join(" "),
  },
}));
</script>
