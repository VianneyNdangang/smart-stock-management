<template>
  <div
    class="flex flex-col gap-3 transition-all duration-300"
  >
    <PageHeader
      :title="t('menu.products')"
      :subtitle="t('products.subtitle')"
      :refresh="
        async () => {
          await productStore.fetchProducts();
        }
      "
      :new="newProduct"
      :loading="loading"
    />
    <section class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
      <DataSommary
        :title="t('products.summary.total')"
        :value="pagination?.total"
        state="primary"
        :icon="IconAnalyze"
      />
      <DataSommary
        :title="t('products.summary.active')"
        :value="summary?.total_active ?? 0"
        state="success"
        :icon="IconCircleCheck"
      />
      <DataSommary
        :title="t('products.summary.inactive')"
        :value="summary?.total_inactive ?? 0"
        state="danger"
        :icon="IconCircleX"
      />
      <DataSommary
        :title="t('products.summary.variants')"
        :value="summary?.total_variants ?? 0"
        state="primary"
        :icon="IconPackages"
      />

      <DataSommary
        :title="t('products.summary.nonPerishable')"
        :value="summary?.total_non_perishable_products ?? 0"
        state="success"
        :icon="IconPackageImport"
      />
      <DataSommary
        :title="t('products.summary.perishable')"
        :value="summary?.total_perishable_products ?? 0"
        state="warning"
        :icon="IconFlask"
      />
    </section>
    <FilterBar
      searchEndPoint="products"
      searchProperty="name"
      routeName="product_detail"
      @results="productStore.setSearchResults"
      @clear="() => productStore.fetchProducts(1)"
    >
      <ProductsFilter />
    </FilterBar>
    <div>
      <div class="flex flex-col">
        <DataTable
          :title="t('menu.products')"
          :records="products"
          :headers="header"
          :total="pagination?.total"
          :loading="loading"
          :totalPages="pagination?.totalPages"
          :page="pagination?.page"
          :hasNext="pagination?.hasNext"
          :hasPrev="pagination?.hasPrev"
          :changePage="handlePageChange"
        >
          <ProductsTableSkeleton />
        </DataTable>
      </div>
    </div>
  </div>

  <CreateProduct
    :product="selectedProduct"
    :isOpen="isCreateProduct"
    @close="
      () => {
        isCreateProduct = false;
        selectedProduct = null;
      }
    "
  />
</template>
<script setup lang="ts">
import { ref, onMounted, h } from "vue";
import { useI18n } from 'vue-i18n'
import { useproductStore } from "@/store/productsStore";
import PageHeader from "@/components/molecules/PageHeader.vue";
import {
  IconAnalyze,
  IconCircleCheck,
  IconCircleX,
  IconEdit,
  IconEye,
  IconFlask,
  IconPackageImport,
  IconPackages,
} from "@tabler/icons-vue";
import DataTable from "@/components/dataTable/DataTable.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import FormateDate from "@/components/formateDate/FormateDate.vue";
import { storeToRefs } from "pinia";
import CreateProduct from "./CreateProduct.vue";
import { useRouter } from "vue-router";
import ProductProfile from "@/components/profile/ProductProfile.vue";
import type { TTableheaders } from "@/components/dataTable/type.ts";
import Badge from "@/components/badge/Badge.vue";
import ProductsTableSkeleton from "@/components/skeleton/ProductsTableSkeleton.vue";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import ProductsFilter from "./ProductsFilter.vue";
import { computed } from "vue";

const productStore = useproductStore();
// const toast = useToastStore();
const router = useRouter();

onMounted(async () => {
  await productStore.fetchProducts();
});

const { products, pagination, summary, loading} = storeToRefs(productStore);
const selectedProduct = ref();

const isCreateProduct = ref(false);

const { t } = useI18n()

const newProduct = {
  label: t('products.new'),
  action: () => (isCreateProduct.value = true),
  icon: IconPackageImport,
};

const handlePageChange = async (page: number) => {
  await productStore.fetchProducts(page);
};

const header = computed<TTableheaders[]>(()=>{
  if(!products.value?.length){
    return []
  }
return [
  {
    textAlign: "left",
    accessor: "name",
    name: () => t('products.columns.name'),
    render: (record: any) =>
      h("div", { class: "flex justify-start gap-2 items-center w-full whitespace-nowrap" }, [
        h(ProductProfile, {
          src: record.image,
        }),
        h(
          "p",
          {
            class: "text-(--text-primary) text-md font-bold",
          },
          record?.name ? record?.name : "-",
        ),
      ]),
    width: "20%",
  },
  {
   textAlign: "left",
   accessor: "units",
  name: () => t('products.columns.variant'),
    render: (record: any) =>
      h(
        Badge,{
          type:'primary',
          message: record?.variants?.length || '-',
        }
      ),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "productBrandName",
    name: () => t('products.columns.brand'),
    render: (record: any) =>
      record?.brand?.productBrandName ? record?.brand?.productBrandName : "-",
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "catedoryName",
    name: () => t('products.columns.category'),
    render: (record: any) =>
      record?.category?.name ? record?.category?.name : "-",
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "is_perishable",
    name: () => t('products.columns.type'),
    render: (record: any) =>
      h(Badge, {
        type: record?.is_perishable ? "warning" : "success",
        message: record?.is_perishable ? "Perishable" : "Non Perishable",
      }),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "creator",
    name: () => t('products.columns.creator'),
    render: (record: any) => h("p",{class: 'text-(--text-secondary)'},record?.created_by?.username ? record.created_by.username : "-") ,
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "created_at",
    name: () => t('products.columns.created_at'),
    render: (record: any) =>
      h(FormateDate, {
        date: record?.created_at || "-",
      }),
    width: "auto",
  },
  {
    textAlign: "right",
    accessor: "actions",
    name: () => t('products.columns.actions'),
    render: (record: any) =>
      h("div", { class: "flex justify-end gap-2" }, [
        h(IconEye, {
          size: 18,
          class: "cursor-pointer text-(--text-primary) hover:text-blue-700",
          onClick: () => {
            router.push({ name: "product_detail", params: { id: record?.id } });
          },
        }),
        h(IconEdit, {
          size: 18,
          class: "cursor-pointer text-(--text-primary) hover:text-blue-700",
          onClick: () => {
            selectedProduct.value = record;
            isCreateProduct.value = true;
          },
        }),
      ]),
    width: "auto",
  },
];
});

</script>
