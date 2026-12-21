import { defineStore } from "pinia";
import { apiClient } from "@/store/api.ts";
import { computed, ref } from "vue";
import useFetchData from "@/hooks/request";

export const usecategoriesStore = defineStore("categories", () => {
  const filters = ref<any>();
  const page = ref(1);
  const limit = ref(20);
  const { data, fetchData, setData, pagination, loading, summary } = useFetchData({
    limit,
    page,
    url: "categories",
    filters,
  });

  const categories = computed(() => data.value);

  const fetchCategories = async (newPage?: number) => {
    if (newPage) {
      page.value = newPage;
    }
    await fetchData();
  };

  const filterCategories = async (values: any) => {
    const data = {
      productId: values.productId || undefined,
      level: values.level === '' || values.level == null ? undefined : Number(values.level),
      is_active:
        values.is_active === "actif"
          ? true
          : values.is_active === "inactive"
            ? false
            : undefined,
    };
    filters.value = data;
    if (values.limit) {
      limit.value = values.limit;
    }
    page.value = 1;
    await fetchCategories();
  };

  const filterSubCategories = (values: any) => {
    const data = {
      parentId: values.parentId,
    };
    filters.value = data;
    fetchCategories();
  };

  const createCategory = async (data: any, id?: string) => {
    const response = await apiClient({
      method: id ? "PATCH" : "POST",
      url: id ? `/categories/${id}` : `/categories`,
      data: data,
    });
    return response;
  };

  const deleteCategory = (id: string) => {
    return apiClient.delete(`/categories/${id}`);
  };

  return {
    fetchCategories,
    setSearchResults: setData,
    categories,
    loading,
    summary,
    createCategory,
    deleteCategory,
    pagination,
    filterCategories,
    filterSubCategories,
  };
});


export const useCategoriyProductsStore = defineStore("categorieProducts", () => {
  const filters = ref<any>();
  const page = ref(1);
  const limit = ref(20);
  const url = ref()
  const { data, fetchData, pagination, loading } = useFetchData({
    limit,
    page,
    url,
    filters
  });

  const products = computed(() => data.value);

  const fetchCategoryProducts = async (id?: string, newPage?: number) => {
    if (newPage) {
      page.value = newPage;
    }if(id){
      url.value = `categories/${id}/products/`
    }
    await fetchData();
  };

  // const filterCategoryProducts = (values: any) => {
  //   const data = {
  //     productId: values.productId,
  //     level: values.level === ''? undefined :Number(values.level),
  //     is_active:
  //       values.is_active === "actif"
  //         ? true
  //         : values.is_active === "inactive"
  //           ? false
  //           : undefined,
  //   };
  //   filters.value = data;
  //   limit.value = values.limit;
  //   fetchCategoryProducts();
  // };

  return {
    fetchCategoryProducts,
    products,
    loading,
    pagination,
    // filterCategoryProducts,
  };
});