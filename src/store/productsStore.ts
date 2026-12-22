import { defineStore } from "pinia";
import { apiClient } from "@/store/api.ts";
import { computed, ref } from "vue";
import useFetchData from "@/hooks/request";

export const useproductStore = defineStore("products", () => {
  const filters = ref<any>(undefined);
  const limit = ref(20);
  const page = ref(1);

  const { data, fetchData, setData, pagination, loading, summary } = useFetchData({
    limit,
    page,
    url: "products",
    filters,
  });

  const products = computed(() => data.value);

  const fetchProducts = async (newPage?: number, newFilter?: any) => {
    if (newPage !== undefined) {
      page.value = newPage;
    }

    if (newFilter !== undefined) {
      filters.value = newFilter;
    }

    await fetchData();
  };

  const filterProducts = (values: any) => {
    const filterData = {
      name: values.name || undefined,

      is_perishable:
        values?.is_perishable === "perishable"
          ? true
          : values?.is_perishable === "nonperishable"
            ? false
            : undefined,

      is_active:
        values?.is_active === "active"
          ? true
          : values?.is_active === "inactive"
            ? false
            : undefined,
    };

    filters.value = filterData;

    if (values.limit) {
      limit.value = values.limit;
    }

    page.value = 1;

    fetchData();
  };

  const createProducts = async (newproducts: any, id?: string) => {
    const file =
      newproducts?.image instanceof File
        ? newproducts.image
        : newproducts?.imageUrl instanceof File
          ? newproducts.imageUrl
          : null;

    if (file) {
      const formData = new FormData();
      Object.entries(newproducts).forEach(([key, val]) => {
        if (key === "imageUrl" || key === "image" || val === undefined || val === null) {
          return;
        }
        formData.append(key, String(val));
      });
      formData.append("image", file);
      return await apiClient({
        method: id ? "PATCH" : "POST",
        url: id ? `/products/${id}/` : `/products/`,
        data: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });
    }

    return await apiClient({
      method: id ? "PATCH" : "POST",
      url: id ? `/products/${id}/` : `/products/`,
      data: newproducts,
    });
  };

  return {
    data,
    fetchProducts,
    filterProducts,
    setSearchResults: setData,
    products,
    loading,
    createProducts,
    pagination,
    summary,
  };
}, {
  persist: {
    pick: ["data", "summary"],
  },
});
