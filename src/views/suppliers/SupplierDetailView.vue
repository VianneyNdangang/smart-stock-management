<template>
  <div class="flex flex-col gap-5">
    <BackButton />

    <PageHeader
      :title="supplier?.name || 'Détails fournisseur'"
      :subtitle="supplier?.code ? `Code: ${supplier.code}` : ''"
      :refresh="loadData"
      :new="newProductAction"
      :loading="productsLoading"
    />

    <Card v-if="supplier">
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p class="text-xs text-(--text-muted)">Contact</p>
          <p class="font-medium text-(--text-primary)">
            {{ supplier.contact_name || "-" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-(--text-muted)">Email</p>
          <p class="font-medium text-(--text-primary)">
            {{ supplier.email || "-" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-(--text-muted)">Téléphone</p>
          <p class="font-medium text-(--text-primary)">
            {{ supplier.phone || "-" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-(--text-muted)">Localisation</p>
          <p class="font-medium text-(--text-primary)">
            {{ [supplier.city, supplier.country].filter(Boolean).join(", ") || "-" }}
          </p>
        </div>
      </div>
    </Card>

    <Card>
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold text-(--text-primary)">
              Catalogue fournisseur ({{ supplierProducts.length }})
            </h2>
            <p class="text-xs text-(--text-muted)">
              Variants fournis, tarifs et délais d'approvisionnement
            </p>
          </div>
          <Button
            type="button"
            name="add-supplier-product"
            variant="primary"
            color="secondary"
            icon="i-tabler-plus"
            label="Associer un variant"
            @click="openCreate"
          />
        </div>

        <SimpleTable
          :data="supplierProducts"
          :columns="columns"
          :loading="productsLoading"
          :selectable="false"
          empty-title="Aucun variant associé"
          empty-message="Associez un variant à ce fournisseur pour suivre ses prix et délais."
        >
          <template #unit_price-cell="{ row }">
            <FormatePrice :price="row.original.unit_price" />
          </template>

          <template #is_preferred-cell="{ row }">
            <Badge
              :type="row.original.is_preferred ? 'success' : 'neutral'"
              :message="row.original.is_preferred ? 'Préféré' : 'Standard'"
            />
          </template>

          <template #actions-cell="{ row }">
            <div class="flex justify-end gap-1">
              <Button
                type="button"
                :name="`edit-sp-${row.index}`"
                variant="ghost"
                color="neutral"
                size="xs"
                icon="i-tabler-edit"
                aria-label="Modifier"
                @click="openEdit(row.original)"
              />
              <Button
                type="button"
                :name="`delete-sp-${row.index}`"
                variant="ghost"
                color="error"
                size="xs"
                icon="i-tabler-trash"
                aria-label="Supprimer"
                @click="confirmDelete(row.original)"
              />
            </div>
          </template>
        </SimpleTable>
      </div>
    </Card>
  </div>

  <CreateSupplierProduct
    :supplier-id="supplierId"
    :item="selectedItem"
    :is-open="isModalOpen"
    @close="isModalOpen = false"
    @saved="loadData"
  />

  <DeleteData
    :action="handleDelete"
    :loading="productsLoading"
    :id="selectedItem?.id"
    :name="selectedItem?.supplier_sku || selectedItem?.variant"
    title="Dissocier ce variant"
    message="Voulez-vous supprimer cette association produit-fournisseur ?"
    :isOpen="isDeleteOpen"
    @close="isDeleteOpen = false"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import type { TableColumn } from "@nuxt/ui";
import { IconPlus } from "@tabler/icons-vue";
import BackButton from "@/components/backbutton/BackButton.vue";
import Badge from "@/components/badge/Badge.vue";
import Button from "@/components/button/Button.vue";
import Card from "@/components/card/Card.vue";
import SimpleTable from "@/components/dataTable/SimpleTable.vue";
import FormatePrice from "@/components/formatePrice/FormatePrice.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
import DeleteData from "@/views/delateData/DeleteData.vue";
import CreateSupplierProduct from "./CreateSupplierProduct.vue";
import { useSupplierStore } from "@/store/supplierStore";

const route = useRoute();
const store = useSupplierStore();
const { supplierProducts, productsLoading } = storeToRefs(store);

const supplierId = computed(() => String(route.params.id ?? ""));
const supplier = ref<any>(null);
const selectedItem = ref<any>(null);
const isModalOpen = ref(false);
const isDeleteOpen = ref(false);

const columns: TableColumn<any>[] = [
  { accessorKey: "supplier_sku", header: "SKU Fournisseur" },
  { accessorKey: "variant", header: "Variant ID" },
  { accessorKey: "unit_price", header: "Prix unitaire" },
  { accessorKey: "lead_time_days", header: "Délai (j)" },
  { accessorKey: "min_order_quantity", header: "Qté min." },
  { accessorKey: "is_preferred", header: "Priorité" },
  {
    id: "actions",
    header: "Actions",
    meta: { class: { th: "text-right" } },
  },
];

const openCreate = () => {
  selectedItem.value = null;
  isModalOpen.value = true;
};

const openEdit = (item: any) => {
  selectedItem.value = item;
  isModalOpen.value = true;
};

const confirmDelete = (item: any) => {
  selectedItem.value = item;
  isDeleteOpen.value = true;
};

const newProductAction = {
  label: "Associer un variant",
  action: () => {
    openCreate();
    return {};
  },
  icon: IconPlus,
};

const loadData = async () => {
  if (!supplierId.value) return;
  const [sup] = await Promise.all([
    store.fetchSupplier(supplierId.value),
    store.fetchSupplierProducts(supplierId.value),
  ]);
  supplier.value = sup;
};

const handleDelete = async () => {
  if (!selectedItem.value?.id || !supplierId.value) return;
  await store.deleteSupplierProduct(supplierId.value, selectedItem.value.id);
  isDeleteOpen.value = false;
  await loadData();
};

onMounted(() => {
  void loadData();
});
</script>
