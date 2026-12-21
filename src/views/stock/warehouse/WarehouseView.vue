<template>
  <div class="flex flex-col gap-3">
    <PageHeader
      :title="t('menu.warehouse')"
      :subtitle="t('warehouse.subtitle')"
      :refresh="
        async () => {
          await store.fetchWarehouses();
        }
      "
      :new="newWarehouse"
      :loading="store.loading"
    />
    <div
      class="flex justify-center md:justify-end items-center flex-col md:flex-row gap-3"
    >
      <DataSommary
        :title="t('warehouse.summary.total')"
        :value="warehouses?.length"
        state="primary"
        :icon="IconBuildingWarehouse"
      />
    </div>
    <FilterBar
      searchEndPoint="warehouses"
      searchProperty="name"
      routeName="warehouse_detail"
      @results="store.setSearchResults"
      @clear="() => store.fetchWarehouses()"
    />
    <div>
      <!-- <LoadingView v-if="" /> -->
      <div class="flex flex-col gap-3">
        <div>
          <Spiner v-if="store.loading" size="md" class="my-20"/>
          <div
            v-else-if="warehouses?.length > 0 && !store.loading"
            class="grid grid-cols-1 md:grid-cols-3 gap-3 w-full"
          >
            <WarehouseCard
              v-for="warehouse in warehouses"
              :warehouse="warehouse"
            />
          </div>
          <div v-else class="w-full my-20">
            <EmptyState
              title="No Warehouses found"
              message="There are no Warehouses to display yet. Create a category to get started."
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  <CreateWarehouse
    :isOpen="isCreateWarehouse"
    @close="isCreateWarehouse = false"
  />
</template>
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
import { IconBuildingWarehouse, IconPlus } from "@tabler/icons-vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import { storeToRefs } from "pinia";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import EmptyState from "@/components/empty/EmptyState.vue";
import { useI18n } from "vue-i18n";
import { useWarehousesStore } from "@/store/warehouseStore";
import WarehouseCard from "@/components/card/WarehouseCard.vue";
import { useRSidebarStore } from "@/store/rSideBareStore";
import Spiner from "@/components/spiner/Spiner.vue";
import CreateWarehouse from "./CreateWarehouse.vue";

const { t } = useI18n();

const store = useWarehousesStore();
const rSidebarStore = useRSidebarStore();
const { warehouses } = storeToRefs(store);
const isCreateWarehouse = ref(false);

const newWarehouse = {
  label: t("warehouse.new"),
  action: () => (isCreateWarehouse.value = true),
  icon: IconPlus,
};

onMounted(async () => {
  await store.fetchWarehouses();
});
onUnmounted(() => {
  rSidebarStore.handleClose();
});
</script>
