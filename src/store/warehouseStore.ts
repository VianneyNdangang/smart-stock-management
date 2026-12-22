import { defineStore } from "pinia";
import { apiClient } from "@/store/api.ts";
import { computed, ref } from "vue";
import useFetchData from "@/hooks/request";

export const useWarehousesStore = defineStore("warehouses", () => {
  const loading = ref(false)
  const warehouses = ref();

  const fetchWarehouses = async()=>{
    loading.value= true
    try {
      const response = (await apiClient.get('warehouses')).data
      warehouses.value = response
    } catch (error) {
      console.error(error)
    }finally{loading.value = false}
  }

  const setSearchResults = (rawResponse: any) => {
    warehouses.value = Array.isArray(rawResponse)
      ? rawResponse
      : (rawResponse?.items ?? []);
  };

  const createWarehouse = async (data: any, id?: string) => {
    return await apiClient({
      method: id ? "PATCH" : "POST",
      url: id ? `/warehouses/${id}/` : `/warehouses/`,
      data,
    });
  };

  return {
    fetchWarehouses,
    setSearchResults,
    warehouses,
    loading,
    createWarehouse,
  };
}, {
  persist: {
    pick: ["warehouses"],
  },
});

export const useWarehouseStockStore = defineStore("warehousesStock", () => {
  const filters = ref<any>();
  const page = ref(1);
  const limit = ref(20);
  const url = ref()
  const { data, fetchData, setData, pagination, loading } = useFetchData({
    limit,
    page,
    url,
    filters,
  });

  const stocks = computed(() => data.value);

  const fetchWarehouseStock = async (id:string, newPage?: number) => {
    if (newPage) {
      page.value = newPage;
    }
    if(id){
      url.value = `stock/warehouses/${id}`
    }
    await fetchData();
  };
  return {
    fetchWarehouseStock,
    setSearchResults: setData,
    stocks,
    loading,
    pagination,
  };
});
