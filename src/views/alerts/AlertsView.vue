<template>
  <div
    class="flex flex-col gap-3 transition-all duration-300"
  >
    <PageHeader
      :title="t('menu.alerts')"
      subtitle="alerts"
      :refresh="
        async () => {
          await alertstore.fetchAlerts();
        }
      "
      :loading="alertstore.loading"
    />
    <div
      class="flex justify-center md:justify-end items-center flex-col md:flex-row gap-3"
    >
      <!-- <DataSommary
        :title="t('alerts.summary.total')"
        :value="pagination?.total"
        state="primary"
        :icon="IconAnalyze"
      /> -->
      <!-- <DataSommary
        :title="t('alerts.summary.nonPerishable')"
        :value="(pagination?.totalalerts ?? 0) - (pagination?.totalPerishables ?? 0)"
        state="success"
        :icon="IconPackageImport"
      /> -->
      <!-- <DataSommary
        :title="t('alerts.summary.perishable')"
        :value="pagination?.totalPerishables"
        state="warning"
        :icon="IconFlask"
      /> -->
    </div>
    <FilterBar
      searchEndPoint="stock-alert/warehouse"
      searchProperty="name"
      routeName="product_detail"
      @results="alertstore.setSearchResults"
      @clear="() => alertstore.fetchAlerts(1)"
    >
    </FilterBar>
    <div>
      <div class="flex flex-col gap-3">
        <div
          v-if="alertstore.alerts?.length > 0"
          class="grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2 gap-3 w-full"
        >
          <div v-for="(alert, idx) in alertstore.alerts" :key="alert?.SKU ?? idx">
            <AlertCard :alert="alert"/>
          </div>
        </div>
        <div v-else class="w-full h-100">
          <EmptyState
            title="No alerts found"
            message=""
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useI18n } from 'vue-i18n'
// import { usealertstore } from "@/store/alertsStore";
// import PageHeader from "@/components/molecules/PageHeader.vue";
// import RightSideBare from "@/components/sideBar/RightSideBare.vue";
// import alertsTableSkeleton from "@/components/skeleton/alertsTableSkeleton.vue";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import { useAlertsStore } from "@/store/alertsStore.ts";
// import CategoryCardSkeleton from "@/components/skeleton/CategoryCardSkeleton.vue";
import AlertCard from "@/components/card/AlertCard.vue";
// import { storeToRefs } from "pinia";
// import Pagination from "@/components/pagination/Pagination.vue";
import { connectSocket, socket } from "@/helpers/socket";
// import { user_token } from "@/helpers/constant";
import EmptyState from "@/components/empty/EmptyState.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
// import { computed } from "vue";



const alertes = ref<any[]>([])
const alertstore = useAlertsStore();
const {t} = useI18n()
// const router = useRouter();
// const {alerts} = storeToRefs(alertstore);
const handlePeakSaleCandidates = (data: any) => {
  alertes.value = data;
};

onMounted(async () => {
  alertstore.fetchAlerts();
  connectSocket();

  socket.on("peak-sale-candidates", handlePeakSaleCandidates);
});

onUnmounted(() => {
  socket.off("peak-sale-candidates", handlePeakSaleCandidates);
});


// const { pagination } = storeToRefs(alertstore);
// const isLoading = ref<boolean>(false);

// const { t } = useI18n()

// const handlePageChange = async (page: number) => {
//   await alertstore.fetchAlerts(page);
// };
</script>
