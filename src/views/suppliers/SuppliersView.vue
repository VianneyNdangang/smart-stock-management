<template>
  <div class="flex flex-col gap-4">
    <PageHeader
      :title="t('suppliers.title')"
      :subtitle="t('suppliers.subtitle')"
      :refresh="() => loadSuppliers(pagination?.page ?? 1)"
      :new="newSupplierAction"
      :loading="loading"
    />

    <div class="flex flex-wrap items-center justify-end gap-3">
      <DataSommary
        :title="t('suppliers.summary.total')"
        :value="pagination?.total ?? 0"
        state="primary"
        :icon="IconTruckDelivery"
      />
      <DataSommary
        :title="t('suppliers.summary.active')"
        :value="activeCount"
        state="success"
        :icon="IconCircleCheck"
      />
    </div>

    <FilterBar
      searchEndPoint="suppliers/"
      searchProperty="name"
      routeName="supplier_detail"
      @results="store.setSearchResults"
      @clear="() => loadSuppliers(1)"
    >
      <SuppliersFilter />
    </FilterBar>

    <DataTable
      :title="t('suppliers.tableTitle')"
      :records="suppliers"
      :headers="headers"
      :total="pagination?.total"
      :loading="loading"
      :totalPages="pagination?.totalPages"
      :page="pagination?.page"
      :hasNext="pagination?.hasNext"
      :hasPrev="pagination?.hasPrev"
      :changePage="loadSuppliers"
    >
      <UsersTableSkeleton />
    </DataTable>
  </div>

  <CreateSupplier
    :supplier="selectedSupplier"
    :isOpen="isCreateOpen"
    @close="closeModal"
    @saved="() => loadSuppliers(pagination?.page ?? 1)"
  />

  <Modal
    v-model="isToggleActiveOpen"
    :title="
      selectedSupplier?.is_active !== false
        ? 'Désactiver le fournisseur'
        : 'Réactiver le fournisseur'
    "
    :description="
      selectedSupplier?.is_active !== false
        ? `Voulez-vous désactiver ${selectedSupplier?.name ?? ''} ?`
        : `Voulez-vous réactiver ${selectedSupplier?.name ?? ''} ?`
    "
    :icon="selectedSupplier?.is_active !== false ? 'i-tabler-ban' : 'i-tabler-circle-check'"
    :confirm-label="selectedSupplier?.is_active !== false ? 'Désactiver' : 'Réactiver'"
    :confirm-loading="loading"
    :ui="{ content: 'sm:max-w-md' }"
    @confirm="handleToggleActive"
    @close="closeToggleModal"
  />
</template>

<script setup lang="ts">
import { computed, h, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import {
  IconBan,
  IconCircleCheck,
  IconEdit,
  IconEye,
  IconPlus,
  IconTruckDelivery,
} from "@tabler/icons-vue";
import Badge from "@/components/badge/Badge.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import DataTable from "@/components/dataTable/DataTable.vue";
import type { TTableheaders } from "@/components/dataTable/type";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import Modal from "@/components/molecules/Modal.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
import UsersTableSkeleton from "@/components/skeleton/UsersTableSkeleton.vue";
import CreateSupplier from "./CreateSupplier.vue";
import SuppliersFilter from "./SuppliersFilter.vue";
import { useSupplierStore } from "@/store/supplierStore";

const router = useRouter();
const { t } = useI18n();
const store = useSupplierStore();
const { suppliers, loading, pagination } = storeToRefs(store);

const isCreateOpen = ref(false);
const isToggleActiveOpen = ref(false);
const selectedSupplier = ref<any>(null);

const activeCount = computed(
  () => suppliers.value.filter((s) => s?.is_active !== false).length,
);

const newSupplierAction = computed(() => ({
  label: t("suppliers.new"),
  action: () => {
    selectedSupplier.value = null;
    isCreateOpen.value = true;
    return {};
  },
  icon: IconPlus,
}));

const loadSuppliers = async (page = 1) => {
  await store.fetchSuppliers(page);
};

const closeModal = () => {
  isCreateOpen.value = false;
  selectedSupplier.value = null;
};

const closeToggleModal = () => {
  isToggleActiveOpen.value = false;
  selectedSupplier.value = null;
};

const handleToggleActive = async () => {
  if (!selectedSupplier.value?.id) return;
  await store.saveSupplier(
    { is_active: !(selectedSupplier.value.is_active !== false) },
    selectedSupplier.value.id,
  );
  closeToggleModal();
  await loadSuppliers(pagination.value?.page ?? 1);
};

const headers: TTableheaders[] = [
  { textAlign: "left", accessor: "code", name: () => t("suppliers.columns.code"), width: "12%" },
  { textAlign: "left", accessor: "name", name: () => t("suppliers.columns.name"), width: "20%" },
  { textAlign: "left", accessor: "contact_name", name: () => t("suppliers.columns.contact"), width: "15%" },
  { textAlign: "left", accessor: "phone", name: () => t("suppliers.columns.phone"), width: "15%" },
  { textAlign: "left", accessor: "city", name: () => t("suppliers.columns.city"), width: "12%" },
  {
    textAlign: "left",
    accessor: "is_active",
    name: () => t("suppliers.columns.status"),
    width: "12%",
    render: (record: any) =>
      h(Badge, {
        type: record?.is_active !== false ? "success" : "danger",
        message: record?.is_active !== false ? t("suppliers.status.active") : t("suppliers.status.inactive"),
      }),
  },
  {
    textAlign: "right",
    accessor: "actions",
    name: () => t("suppliers.columns.actions"),
    width: "auto",
    render: (record: any) =>
      h("div", { class: "flex justify-end gap-2" }, [
        h(IconEye, {
          size: 18,
          title: "Voir les produits",
          class: "cursor-pointer text-(--secondary) hover:opacity-80",
          onClick: () => router.push(`/supplier-detail/${record.id}`),
        }),
        h(IconEdit, {
          size: 18,
          title: "Modifier",
          class: "cursor-pointer text-(--text-primary) hover:text-blue-700",
          onClick: () => {
            selectedSupplier.value = record;
            isCreateOpen.value = true;
          },
        }),
        h(record?.is_active !== false ? IconBan : IconCircleCheck, {
          size: 18,
          title: record?.is_active !== false ? "Désactiver" : "Réactiver",
          class:
            record?.is_active !== false
              ? "cursor-pointer text-(--danger) hover:opacity-80"
              : "cursor-pointer text-(--success) hover:opacity-80",
          onClick: () => {
            selectedSupplier.value = record;
            isToggleActiveOpen.value = true;
          },
        }),
      ]),
  },
];

onMounted(() => {
  void loadSuppliers(1);
});
</script>
