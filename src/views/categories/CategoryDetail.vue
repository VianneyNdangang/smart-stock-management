<template>
  <div class="flex flex-col gap-3">
    <LoadingView v-if="loading" />
    <BackButton />
    <PageHeader
      v-if="category"
      :title="`Detail sur la categorie ` + category?.name"
      :subtitle="category?.description"
      :refresh="() => handleChangecategory(category.id)"
      :loading="refreshLoading"
    />

    <section>
      <Card v-if="category">
        <div class="flex flex-col gap-3">
          <div class="flex justify-between">
            <p class="text-lg text-(text-primary) font-bold">
              {{ category?.name }}
            </p>
            <Badge type="success" :message="`Level ` + category?.level" />
          </div>
          <p class="text-sm text-(--text-secondary)">
            {{ category?.description }}
          </p>
          <div class="flex flex-col md:flex-row gap-3">
            <!-- Informations -->

            <div class="flex justify-between gap-3 px-5 w-full">
              <div
                v-if="category?.parentName"
                class="rounded border border-(--border) p-4 w-full"
              >
                <p class="text-sm text-(--text-secondary)">Parent</p>
                <p class="font-medium px-2">
                  {{ category?.parentName }}
                </p>
              </div>
              <div class="rounded border border-(--border) p-4 w-full">
                <p class="text-sm text-(--text-secondary)">Subcategories</p>
                <p class="font-medium px-2">
                  {{ subcategories.length }}
                </p>
              </div>

              <div class="rounded border border-(--border) p-4 w-full">
                <p class="text-sm text-(--text-secondary)">Total product</p>
                <p class="font-medium px-2">
                  {{
                    products?.length > 0
                      ? productsPagination?.total
                      : category?.products?.total
                  }}
                </p>
              </div>
            </div>
          </div>
          <div class="flex justify-start items-center gap-2">
            <p class="text-sm">Created at:</p>
            <FormateDate :date="category?.created_at" />
          </div>
        </div>
      </Card>
    </section>
    <div v-if="store.loading">
      <LoadingView />
    </div>
    <div v-else :class="subcategories.length > 0 && products?.length > 0 ? `grid grid-cols-1 md:grid-cols-3 gap-3`:``">
      <!-- <div  v-else class="flex"> -->
      <section v-if="subcategories.length > 0" class="flex flex-col gap-2 col-span-1 md:col-span-2">
        <h1 class="text-lg font-bold text-(--text-primary)">
          Liste sous categories.
        </h1>
        
        <!-- <p class="text-sm text-(--text-secondary)">Liste sous categories.</p> -->
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div v-if="loading" v-for="i in 20" :key="i">
            <CategoryCardSkeleton />
          </div>
          <div
            v-else
            v-for="(category, index) in subcategories"
            :key="index"
            class="cursor-pointer"
            @click="
              () => {
                handleChangecategory(category.id);
              }
            "
          >
            <CategoryCard :category="category" :editeHandler="() => {}" />
          </div>
        </div>
        <Pagination
          :totalPages="pagination?.totalPages"
          :hasNext="pagination?.hasNext"
          :hasPrev="pagination?.hasPrev"
          :page="pagination?.page"
          @changePage="handlePageChange"
        />
      </section>
      <section v-if="products?.length > 0" class="sticky top-33">
        <DataTable
          title="products of this category"
          :records="products"
          :headers="header"
          :total="productsPagination?.total"
          :loading="false"
          :totalPages="productsPagination?.totalPages"
          :page="productsPagination?.page"
          :hasNext="productsPagination?.hasNext"
          :hasPrev="productsPagination?.hasPrev"
          :changePage="handleProductsPageChange"
        />
      </section>
    </div>
    <section class="flex flex-col gap-2 w-full"></section>
  </div>
</template>
<script setup lang="ts">
import Badge from "@/components/badge/Badge.vue";
import Card from "@/components/card/Card.vue";
import CategoryCard from "@/components/card/CategoryCard.vue";
import DataTable from "@/components/dataTable/DataTable.vue";
import type { TTableheaders } from "@/components/dataTable/type";
import FormateDate from "@/components/formateDate/FormateDate.vue";
import Pagination from "@/components/pagination/Pagination.vue";
import ProductProfile from "@/components/profile/ProductProfile.vue";
import CategoryCardSkeleton from "@/components/skeleton/CategoryCardSkeleton.vue";
import useFetchData from "@/hooks/request";
import { apiClient } from "@/store/api";
import { useToast } from "@nuxt/ui/composables";
import { IconEye } from "@tabler/icons-vue";
import { computed, h, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useCategoriyProductsStore } from "@/store/categoryStore";
import BackButton from "@/components/backbutton/BackButton.vue";
import { storeToRefs } from "pinia";
import LoadingView from "@/components/molecules/LoadingView.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
const { t } = useI18n();

const route = useRoute();
const router = useRouter();

const store = useCategoriyProductsStore();

const category = ref();
const toast = useToast();
const refreshLoading = ref(false);
const subcategories = computed(() => data.value);
const { products } = storeToRefs(store);
const productsPagination = computed(() => store.pagination);
const page = ref(1);
const filters = ref<any>();
const limit = ref(20);
const { data, fetchData, pagination, loading } = useFetchData({
  limit,
  url: "categories",
  page,
  filters,
});

const handleChangecategory = async (id: string) => {
  refreshLoading.value = true;
  try {
    const items = (await apiClient.get(`categories/${id}/`)).data;
    category.value = items;
    if (String(route.params.id) !== String(id)) {
      await router.push({ name: "category_detail", params: { id } });
    }
  } catch (error) {
    toast.add({
      title: "Opération échouée",
      description: "Impossible de récupérer les détails de la catégorie",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    refreshLoading.value = false;
  }
};
const handlePageChange = async (pag: number) => {
  page.value = pag;
  fetchData();
};

const handleProductsPageChange = async (page: number) => {
  await store.fetchCategoryProducts(category.value?.id, page);
};

watch(
  () => route.params.id as string,
  async (newId) => {
    if (!newId) return;
    await handleChangecategory(newId);
    store.fetchCategoryProducts(newId);
    filters.value = {
      parent: newId,
    };
    fetchData();
  },
  {
    immediate: true,
  },
);
const header = computed<TTableheaders[]>(() => {
  if (!products.value?.length) {
    return [];
  }
  return [
    {
      textAlign: "left",
      accessor: "name",
      name: () => t("products.columns.name"),
      render: (record: any) =>
        h(
          "div",
          {
            class:
              "flex justify-start gap-2 items-center w-full whitespace-nowrap",
          },
          [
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
          ],
        ),
      width: "20%",
    },
    {
      textAlign: "left",
      accessor: "productBrandName",
      name: () => t("products.columns.brand"),
      render: (record: any) =>
        record?.brand?.productBrandName ? record?.brand?.productBrandName : "-",
      width: "auto",
    },
    
    {
      textAlign: "left",
      accessor: "is_perishable",
      name: () => t("products.columns.type"),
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
      name: () => t("products.columns.creator"),
      render: (record: any) =>
        h(
          "p",
          { class: "text-(--text-secondary)" },
          record?.created_by?.username ? record.created_by.username : "-",
        ),
      width: "auto",
    },
    {
      textAlign: "left",
      accessor: "created_at",
      name: () => t("products.columns.created_at"),
      render: (record: any) =>
        h(FormateDate, {
          date: record?.created_at || "-",
        }),
      width: "auto",
    },
    {
      textAlign: "right",
      accessor: "actions",
      name: () => t("products.columns.actions"),
      render: (record: any) =>
        h("div", { class: "flex justify-end gap-2" }, [
          h(IconEye, {
            size: 18,
            class: "cursor-pointer text-(--text-primary) hover:text-blue-700",
            onClick: () => {
              router.push({
                name: "product_detail",
                params: { id: record?.id },
              });
            },
          }),
        ]),
      width: "auto",
    },
  ];
});
</script>
