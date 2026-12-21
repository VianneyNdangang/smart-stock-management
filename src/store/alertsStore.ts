import { defineStore } from "pinia";
import { computed, ref } from "vue";
import useFetchData from "@/hooks/request";

export const useAlertsStore = defineStore("alerts", () => {
//   const filters = ref<any>(undefined);
  const limit = ref(20);
  const page = ref(1);
//   const id = ref('')
  // const url = ref()
  const filters = ref<any>(undefined)
  const { data, fetchData, setData, pagination, loading } = useFetchData({
    limit,
    page,
    url: `stock-alert/warehouse`,
    filters,
  });

  const alerts = computed(() => data.value);
 

  const fetchAlerts = async (newPage?: number, newId?: any, ) => {
   
    if (newPage !== undefined) {
      page.value = newPage;
    }

    if (newId !== undefined) {
      filters.value = {warehouseId: newId};
    }
    await fetchData(); 
  };

  // const filterAlerts = (values: any) => {
    // const filterData = {
    //   name: values.name || undefined,

    //   perishable:
    //     values?.perishable === "perishable"
    //       ? true
    //       : values?.perishable === "nonperishable"
    //         ? false
    //         : undefined,

    //   is_active:
    //     values?.is_active === "actif"
    //       ? true
    //       : values?.is_active === "inactive"
    //         ? false
    //         : undefined,
    // };

    // filters.value = filterData;

  //   if (values.limit) {
  //     limit.value = values.limit;
  //   }

  //   page.value = 1;

  //   fetchData();
  // };
  return {
    fetchAlerts,
    setSearchResults: setData,
    // filterAlerts,
    alerts,
    loading,
    pagination,
  };
});
