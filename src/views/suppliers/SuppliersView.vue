<template>
  <div class="flex flex-col gap-4">
    <PageHeader
      title="Fournisseurs"
      subtitle="Gérez vos fournisseurs et leurs conditions d'approvisionnement"
      :refresh="() => loadSuppliers(pagination.page)"
      :new="newSupplierAction"
      :loading="loading"
    />

    <div class="flex flex-wrap items-center justify-end gap-3">
      <DataSommary
        title="Total fournisseurs"
        :value="pagination.total"
        state="primary"
        :icon="IconTruckDelivery"
      />
      <DataSommary
        title="Actifs"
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
      title="fournisseurs"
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
    @saved="() => loadSuppliers(pagination.page)"
  />

  <DeleteData
    :action="handleDelete"
    :loading="loading"
    :id="selectedSupplier?.id"
    :name="selectedSupplier?.name"
    title="Supprimer le fournisseur"
    message="Cette action supprimera définitivement ce fournisseur et ses associations produits."
    :isOpen="isDeleteOpen"
    @close="closeDelete"
  />
</template>

<script setup lang="ts">
import { computed, h, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import {
  IconCircleCheck,
  IconEdit,
  IconEye,
  IconPlus,
  IconTrash,
  IconTruckDelivery,
} from "@tabler/icons-vue";
import Badge from "@/components/badge/Badge.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import DataTable from "@/components/dataTable/DataTable.vue";
import type { TTableheaders } from "@/components/dataTable/type";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
import UsersTableSkeleton from "@/components/skeleton/UsersTableSkeleton.vue";
import DeleteData from "@/views/delateData/DeleteData.vue";
import CreateSupplier from "./CreateSupplier.vue";
import SuppliersFilter from "./SuppliersFilter.vue";
import { useSupplierStore } from "@/store/supplierStore";

const router = useRouter();
const store = useSupplierStore();
const { suppliers, loading, pagination } = storeToRefs(store);

const isCreateOpen = ref(false);
const isDeleteOpen = ref(false);
const selectedSupplier = ref<any>(null);

const activeCount = computed(
  () => suppliers.value.filter((s) => s?.is_active !== false).length,
);

const newSupplierAction = {
  label: "Nouveau fournisseur",
  action: () => {
    selectedSupplier.value = null;
    isCreateOpen.value = true;
    return {};
  },
  icon: IconPlus,
};

const loadSuppliers = async (page = 1) => {
  await store.fetchSuppliers(page);
};

const closeModal = () => {
  isCreateOpen.value = false;
  selectedSupplier.value = null;
};

const closeDelete = () => {
  isDeleteOpen.value = false;
  selectedSupplier.value = null;
};

const handleDelete = async () => {
  if (!selectedSupplier.value?.id) return;
  await store.deleteSupplier(selectedSupplier.value.id);
  closeDelete();
  await loadSuppliers(pagination.value.page);
};

const headers: TTableheaders[] = [
  { textAlign: "left", accessor: "code", name: "Code", width: "12%" },
  { textAlign: "left", accessor: "name", name: "Fournisseur", width: "20%" },
  { textAlign: "left", accessor: "contact_name", name: "Contact", width: "15%" },
  { textAlign: "left", accessor: "phone", name: "Téléphone", width: "15%" },
  { textAlign: "left", accessor: "city", name: "Ville", width: "12%" },
  {
    textAlign: "left",
    accessor: "is_active",
    name: "Statut",
    width: "12%",
    render: (record: any) =>
      h(Badge, {
        type: record?.is_active !== false ? "success" : "danger",
        message: record?.is_active !== false ? "Actif" : "Inactif",
      }),
  },
  {
    textAlign: "right",
    accessor: "actions",
    name: "Actions",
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
        h(IconTrash, {
          size: 18,
          title: "Supprimer",
          class: "cursor-pointer text-(--danger) hover:text-red-700",
          onClick: () => {
            selectedSupplier.value = record;
            isDeleteOpen.value = true;
          },
        }),
      ]),
  },
];

onMounted(() => {
  void loadSuppliers(1);
});
</script>
