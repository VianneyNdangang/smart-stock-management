<template>
  <div class="flex flex-col gap-5">
    <BackButton />

    <PageHeader
      :title="supplier?.name || t('suppliers.detailTitle')"
      :subtitle="supplier?.code ? `${t('suppliers.columns.code')}: ${supplier.code}` : ''"
      :refresh="loadData"
      :new="newProductAction"
      :loading="productsLoading"
    />

    <Card v-if="supplier">
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p class="text-xs text-(--text-muted)">{{ t('suppliers.columns.contact') }}</p>
          <p class="font-medium text-(--text-primary)">
            {{ supplier.contact_name || "-" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-(--text-muted)">{{ t('suppliers.form.email') }}</p>
          <p class="font-medium text-(--text-primary)">
            {{ supplier.email || "-" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-(--text-muted)">{{ t('suppliers.columns.phone') }}</p>
          <p class="font-medium text-(--text-primary)">
            {{ supplier.phone || "-" }}
          </p>
        </div>
        <div>
          <p class="text-xs text-(--text-muted)">{{ t('suppliers.columns.city') }}</p>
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
              {{ t('suppliers.catalogTitle') }} ({{ supplierProducts.length }})
            </h2>
            <p class="text-xs text-(--text-muted)">
              {{ t('suppliers.catalogSubtitle') }}
            </p>
          </div>
          <Button
            type="button"
            name="add-supplier-product"
            variant="primary"
            color="secondary"
            icon="i-tabler-plus"
            :label="t('suppliers.linkVariant')"
            @click="openCreate"
          />
        </div>

        <SimpleTable
          :data="supplierProducts"
          :columns="columns"
          :loading="productsLoading"
          :selectable="false"
          :empty-title="t('suppliers.emptyTitle')"
          :empty-message="t('suppliers.emptyMessage')"
        >
          <template #unit_price-cell="{ row }">
            <FormatePrice :price="row.original.unit_price" />
          </template>

          <template #is_preferred-cell="{ row }">
            <Badge
              :type="row.original.is_preferred ? 'success' : 'neutral'"
              :message="row.original.is_preferred ? t('suppliers.status.preferred') : t('suppliers.status.standard')"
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
    :title="t('suppliers.unlinkTitle')"
    :message="t('suppliers.unlinkMessage')"
    :isOpen="isDeleteOpen"
    @close="isDeleteOpen = false"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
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
const { t } = useI18n();
const store = useSupplierStore();
const { supplierProducts, productsLoading } = storeToRefs(store);

const supplierId = computed(() => String(route.params.id ?? ""));
const supplier = ref<any>(null);
const selectedItem = ref<any>(null);
const isModalOpen = ref(false);
const isDeleteOpen = ref(false);

const columns = computed<TableColumn<any>[]>(() => [
  { accessorKey: "supplier_sku", header: t("suppliers.columns.supplierSku") },
  { accessorKey: "variant", header: t("suppliers.columns.variantId") },
  { accessorKey: "unit_price", header: t("suppliers.columns.unitPrice") },
  { accessorKey: "lead_time_days", header: t("suppliers.columns.leadTime") },
  { accessorKey: "min_order_quantity", header: t("suppliers.columns.minQty") },
  { accessorKey: "is_preferred", header: t("suppliers.columns.priority") },
  {
    id: "actions",
    header: t("suppliers.columns.actions"),
    meta: { class: { th: "text-right" } },
  },
]);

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

const newProductAction = computed(() => ({
  label: t("suppliers.linkVariant"),
  action: () => {
    openCreate();
    return {};
  },
  icon: IconPlus,
}));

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
