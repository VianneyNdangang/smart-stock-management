<template>
  <div class="flex flex-col gap-4">
    <PageHeader
      :title="t('damagedItems.title')"
      :subtitle="t('damagedItems.subtitle')"
      :refresh="() => loadItems(pagination?.page ?? 1)"
      :new="newItemAction"
      :loading="loading"
    />

    <div class="flex flex-wrap items-center justify-end gap-3">
      <DataSommary
        :title="t('damagedItems.summary.total')"
        :value="pagination?.total ?? 0"
        state="warning"
        :icon="IconAlertTriangle"
      />
      <DataSommary
        :title="t('damagedItems.summary.units')"
        :value="totalDamagedQuantity"
        state="danger"
        :icon="IconPackages"
      />
    </div>

    <FilterBar
      searchEndPoint="inventory/damaged-items/"
      searchProperty="description"
      routeName="damaged_items"
      @results="store.setSearchResults"
      @clear="() => loadItems(1)"
    >
      <DamagedItemsFilter />
    </FilterBar>

    <DataTable
      :title="t('damagedItems.tableTitle')"
      :records="items"
      :headers="headers"
      :total="pagination?.total"
      :loading="loading"
      :totalPages="pagination?.totalPages"
      :page="pagination?.page"
      :hasNext="pagination?.hasNext"
      :hasPrev="pagination?.hasPrev"
      :changePage="loadItems"
    >
      <UsersTableSkeleton />
    </DataTable>
  </div>

  <CreateDamagedItem
    :item="selectedItem"
    :isOpen="isCreateOpen"
    @close="closeModal"
    @saved="() => loadItems(pagination?.page ?? 1)"
  />

  <DeleteData
    :action="handleDelete"
    :loading="loading"
    :id="selectedItem?.id"
    :name="selectedItem?.reason"
    :title="t('damagedItems.deleteTitle')"
    :message="t('damagedItems.deleteMessage')"
    :isOpen="isDeleteOpen"
    @close="closeDelete"
  />
</template>

<script setup lang="ts">
import { computed, h, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { storeToRefs } from "pinia";
import {
  IconAlertTriangle,
  IconEdit,
  IconPackages,
  IconPlus,
  IconTrash,
} from "@tabler/icons-vue";
import Badge from "@/components/badge/Badge.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import DataTable from "@/components/dataTable/DataTable.vue";
import type { TTableheaders } from "@/components/dataTable/type";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import FormateDate from "@/components/formateDate/FormateDate.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
import UsersTableSkeleton from "@/components/skeleton/UsersTableSkeleton.vue";
import DeleteData from "@/views/delateData/DeleteData.vue";
import CreateDamagedItem from "./CreateDamagedItem.vue";
import DamagedItemsFilter from "./DamagedItemsFilter.vue";
import { useDamagedItemsStore } from "@/store/damagedItemsStore";

const { t } = useI18n();
const store = useDamagedItemsStore();
const { items, loading, pagination } = storeToRefs(store);

const isCreateOpen = ref(false);
const isDeleteOpen = ref(false);
const selectedItem = ref<any>(null);

const totalDamagedQuantity = computed(() =>
  items.value.reduce((sum, item) => sum + Number(item?.quantity ?? 0), 0),
);

const reasonMap: Record<string, string> = {
  DAMAGED: "warning",
  EXPIRED: "danger",
  BROKEN: "danger",
  UNUSABLE: "danger",
  LOST: "neutral",
  OTHER: "neutral",
};

const newItemAction = computed(() => ({
  label: t("damagedItems.new"),
  action: () => {
    selectedItem.value = null;
    isCreateOpen.value = true;
    return {};
  },
  icon: IconPlus,
}));

const loadItems = async (page = 1) => {
  await store.fetchItems(page);
};

const closeModal = () => {
  isCreateOpen.value = false;
  selectedItem.value = null;
};

const closeDelete = () => {
  isDeleteOpen.value = false;
  selectedItem.value = null;
};

const handleDelete = async () => {
  if (!selectedItem.value?.id) return;
  await store.deleteItem(selectedItem.value.id);
  closeDelete();
  await loadItems(pagination.value.page);
};

const headers: TTableheaders[] = [
  { textAlign: "left", accessor: "stock", name: () => t("damagedItems.columns.stockId"), width: "20%" },
  { textAlign: "left", accessor: "quantity", name: () => t("damagedItems.columns.quantity"), width: "12%" },
  {
    textAlign: "left",
    accessor: "reason",
    name: () => t("damagedItems.columns.reason"),
    width: "15%",
    render: (record: any) => {
      const type = reasonMap[record?.reason] ?? "neutral";
      const message = record?.reason ? t(`damagedItems.reasons.${record.reason}`) : "-";
      return h(Badge, { type, message });
    },
  },
  { textAlign: "left", accessor: "description", name: () => t("damagedItems.columns.description"), width: "25%" },
  {
    textAlign: "left",
    accessor: "recorded_at",
    name: () => t("damagedItems.columns.recordedAt"),
    width: "15%",
    render: (record: any) =>
      record?.recorded_at ? h(FormateDate, { date: record.recorded_at }) : "-",
  },
  {
    textAlign: "right",
    accessor: "actions",
    name: () => t("damagedItems.columns.actions"),
    width: "auto",
    render: (record: any) =>
      h("div", { class: "flex justify-end gap-2" }, [
        h(IconEdit, {
          size: 18,
          title: "Modifier",
          class: "cursor-pointer text-(--text-primary) hover:text-blue-700",
          onClick: () => {
            selectedItem.value = record;
            isCreateOpen.value = true;
          },
        }),
        h(IconTrash, {
          size: 18,
          title: "Supprimer",
          class: "cursor-pointer text-(--danger) hover:text-red-700",
          onClick: () => {
            selectedItem.value = record;
            isDeleteOpen.value = true;
          },
        }),
      ]),
  },
];

onMounted(() => {
  void loadItems(1);
});
</script>
