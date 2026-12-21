import { computed, ref } from "vue";
import { defineStore } from "pinia";
import useFetchData from "@/hooks/request";
import { apiClient } from "@/store/api";

export const useDamagedItemsStore = defineStore("damagedItems", () => {
  const page = ref(1);
  const limit = ref(20);
  const filters = ref<Record<string, any>>({});
  const { data, fetchData, setData, pagination, loading } = useFetchData({
    limit,
    page,
    filters,
    url: "inventory/damaged-items/",
  });

  const items = computed(() => data.value);

  const fetchItems = async (newPage?: number) => {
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

  const saveItem = async (payload: Record<string, any>, id?: string) => {
    const res = await apiClient({
      method: id ? "PATCH" : "POST",
      url: id ? `/inventory/damaged-items/${id}/` : "/inventory/damaged-items/",
      data: payload,
    });
    return res.data;
  };

  const deleteItem = async (id: string) => {
    await apiClient.delete(`/inventory/damaged-items/${id}/`);
  };

  return {
    items,
    loading,
    pagination,
    fetchItems,
    applyFilters,
    setSearchResults: setData,
    saveItem,
    deleteItem,
  };
});
