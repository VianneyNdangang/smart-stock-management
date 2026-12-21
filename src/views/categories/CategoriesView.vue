<template>
  <div class="flex flex-col gap-3">
    <PageHeader
      title="Categories"
      subtitle="Organize products into categories for easier inventory management."
      :refresh="
        async () => {
          await store.fetchCategories();
        }
      "
      :new="newCategory"
      :loading="store.loading"
    />
    <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      <DataSommary
        :title="t('categories.summary.active')"
        :value="summary?.total_active ?? 0"
        state="success"
        :icon="IconCircleCheck"
      />
      <DataSommary
        :title="t('categories.summary.inactive')"
        :value="summary?.total_inactive ?? 0"
        state="danger"
        :icon="IconCircleX"
      />
      <DataSommary
        :title="t('categories.summary.root')"
        :value="summary?.total_root ?? 0"
        state="primary"
        :icon="IconFolders"
      />
      <DataSommary
        :title="t('categories.summary.withChildren')"
        :value="summary?.total_with_children ?? 0"
        state="warning"
        :icon="IconFolderPlus"
      />
      <DataSommary
        :title="t('categories.summary.withoutChildren')"
        :value="summary?.total_without_children ?? 0"
        state="primary"
        :icon="IconFolder"
      />
      <DataSommary
        :title="t('categories.summary.maxLevel')"
        :value="summary?.max_level ?? 0"
        state="warning"
        :icon="IconStack2"
      />
    </section>
    <FilterBar
      searchEndPoint="categories"
      searchProperty="name"
      routeName="category_detail"
      @results="store.setSearchResults"
      @clear="() => store.fetchCategories(1)"
    >
      <CategoriesFilter />
    </FilterBar>
    <div>
      <!-- <LoadingView v-if="" /> -->
      <div class="flex flex-col gap-3">
        <div
          v-if="store.loading"
          class="grid grid-cols-1 lg:grid-cols-4 md:grid-cols-3 gap-3 w-full"
        >
          <div v-for="i in 20" :key="i">
            <CategoryCardSkeleton />
          </div>
        </div>
        <div
          v-else-if="categories?.length > 0"
          class="grid grid-cols-1 lg:grid-cols-4 md:grid-cols-3 gap-3 w-full"
        >
          <div v-for="category in categories" :key="category.id">
            <CategoryCard
              :category="category"
              :editeHandler="() => editeHandler(category)"
            />
          </div>
        </div>
        <div v-else class="w-full">
          <EmptyState
            title="No categories found"
            message="There are no categories to display yet. Create a category to get started."
          />
        </div>

        <Pagination
          @changePage="handlePageChange"
          :totalPages="pagination?.totalPages"
          :page="pagination?.page"
          :hasNext="pagination?.hasNext"
          :hasPrev="pagination?.hasPrev"
        />
      </div>
    </div>
  </div>
  <CreateCategory
    :category="categoryEdit"
    :isOpen="isCreateCat"
    @close="() => { isCreateCat = false; categoryEdit = null; }"
  />
</template>
<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import PageHeader from "@/components/molecules/PageHeader.vue";
import {
  IconCircleCheck,
  IconCircleX,
  IconFolder,
  IconFolderPlus,
  IconFolders,
  IconStack2,
} from "@tabler/icons-vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import { usecategoriesStore } from "@/store/categoryStore";
import { storeToRefs } from "pinia";
import Pagination from "@/components/pagination/Pagination.vue";
import CategoryCard from "@/components/card/CategoryCard.vue";
import CategoryCardSkeleton from "@/components/skeleton/CategoryCardSkeleton.vue";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import CategoriesFilter from "./CategoriesFilter.vue";
import EmptyState from "@/components/empty/EmptyState.vue";
import CreateCategory from "./CreateCategory.vue";

const isCreateCat = ref(false);
const newCategory = {
  label: "New Category",
  action: () => (isCreateCat.value = true),
  icon: IconFolderPlus,
};

const categoryEdit = ref();
// const categoryDetail = ref();
const store = usecategoriesStore();
const { categories, pagination, summary } = storeToRefs(store);
const { t } = useI18n();

const handlePageChange = async (page: number) => {
  await store.fetchCategories(page);
};

const editeHandler = (item: any) => {
  categoryEdit.value = item;
  isCreateCat.value = true;
};
onMounted(async () => {
  await store.fetchCategories();
});
</script>
