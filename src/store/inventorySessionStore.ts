import { computed, ref } from "vue";
import { defineStore } from "pinia";
import useFetchData from "@/hooks/request";
import { apiClient } from "@/store/api";

export const useInventorySessionStore = defineStore("inventorySessions", () => {
  const page = ref(1);
  const limit = ref(20);
  const filters = ref<Record<string, any>>({});
  const { data, fetchData, setData, pagination, loading } = useFetchData({
    limit,
    page,
    filters,
    url: "inventory/sessions/",
  });

  const sessions = computed(() => data.value);
  const counts = ref<any[]>([]);
  const countsLoading = ref(false);

  const fetchSessions = async (newPage?: number) => {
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

  const fetchSession = async (id: string) => {
    const res = await apiClient.get(`/inventory/sessions/${id}/`);
    return res.data;
  };

  const saveSession = async (payload: Record<string, any>, id?: string) => {
    const res = await apiClient({
      method: id ? "PATCH" : "POST",
      url: id ? `/inventory/sessions/${id}/` : "/inventory/sessions/",
      data: payload,
    });
    return res.data;
  };

  const deleteSession = async (id: string) => {
    await apiClient.delete(`/inventory/sessions/${id}/`);
  };

  const runSessionAction = async (
    id: string,
    action: "start" | "complete" | "cancel",
  ) => {
    const res = await apiClient.post(`/inventory/sessions/${id}/${action}/`);
    return res.data;
  };

  const fetchCounts = async (inventoryId: string) => {
    countsLoading.value = true;
    try {
      const res = await apiClient.get(`/inventory/sessions/${inventoryId}/counts/`, {
        params: { limit: 200 },
      });
      const results = res.data?.results ?? res.data ?? [];
      counts.value = Array.isArray(results) ? results : [];
    } finally {
      countsLoading.value = false;
    }
  };

  const saveCount = async (
    inventoryId: string,
    payload: Record<string, any>,
    id?: string,
  ) => {
    const res = await apiClient({
      method: id ? "PATCH" : "POST",
      url: id
        ? `/inventory/sessions/${inventoryId}/counts/${id}/`
        : `/inventory/sessions/${inventoryId}/counts/`,
      data: payload,
    });
    return res.data;
  };

  const deleteCount = async (inventoryId: string, id: string) => {
    await apiClient.delete(`/inventory/sessions/${inventoryId}/counts/${id}/`);
  };

  return {
    sessions,
    counts,
    loading,
    countsLoading,
    pagination,
    fetchSessions,
    applyFilters,
    setSearchResults: setData,
    fetchSession,
    saveSession,
    deleteSession,
    runSessionAction,
    fetchCounts,
    saveCount,
    deleteCount,
  };
});
