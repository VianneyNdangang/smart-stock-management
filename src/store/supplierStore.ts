import { computed, ref } from "vue";
import { defineStore } from "pinia";
import useFetchData from "@/hooks/request";
import { apiClient } from "@/store/api";

export const useSupplierStore = defineStore("suppliers", () => {
  const page = ref(1);
  const limit = ref(20);
  const filters = ref<Record<string, any>>({});
  const { data, fetchData, setData, pagination, loading } = useFetchData({
    limit,
    page,
    filters,
    url: "suppliers/",
  });

  const suppliers = computed(() => data.value);
  const supplierProducts = ref<any[]>([]);
  const productsLoading = ref(false);

  const fetchSuppliers = async (newPage?: number) => {
    if (newPage) {
      page.value = newPage;
    }
    await fetchData();
  };

  const applyFilters = async (newFilters: Record<string, any>, newLimit?: number) => {
    filters.value = newFilters;
    if (newLimit) limit.value = newLimit;
    page.value = 1;
    await fetchData();
  };

  const fetchSupplier = async (id: string) => {
    const res = await apiClient.get(`/suppliers/${id}/`);
    return res.data;
  };

  const saveSupplier = async (payload: Record<string, any>, id?: string) => {
    const res = await apiClient({
      method: id ? "PATCH" : "POST",
      url: id ? `/suppliers/${id}/` : "/suppliers/",
      data: payload,
    });
    return res.data;
  };

  const deleteSupplier = async (id: string) => {
    await apiClient.delete(`/suppliers/${id}/`);
  };

  const fetchSupplierProducts = async (supplierId: string) => {
    productsLoading.value = true;
    try {
      const res = await apiClient.get(`/suppliers/${supplierId}/products/`, {
        params: { limit: 100 },
      });
      const results = res.data?.results ?? res.data ?? [];
      supplierProducts.value = Array.isArray(results) ? results : [];
    } finally {
      productsLoading.value = false;
    }
  };

  const saveSupplierProduct = async (
    supplierId: string,
    payload: Record<string, any>,
    id?: string,
  ) => {
    const res = await apiClient({
      method: id ? "PATCH" : "POST",
      url: id
        ? `/suppliers/${supplierId}/products/${id}/`
        : `/suppliers/${supplierId}/products/`,
      data: payload,
    });
    return res.data;
  };

  const deleteSupplierProduct = async (supplierId: string, id: string) => {
    await apiClient.delete(`/suppliers/${supplierId}/products/${id}/`);
  };

  return {
    suppliers,
    supplierProducts,
    loading,
    productsLoading,
    pagination,
    fetchSuppliers,
    applyFilters,
    setSearchResults: setData,
    fetchSupplier,
    saveSupplier,
    deleteSupplier,
    fetchSupplierProducts,
    saveSupplierProduct,
    deleteSupplierProduct,
  };
});
