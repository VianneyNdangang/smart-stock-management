<template>
  <form class="w-full" @submit.prevent>
    <div class="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Select
        v-model="filters.reason"
        name="reason"
        :label="t('damagedItems.columns.reason')"
        :options="[
          { label: t('damagedItems.filter.all'), value: 'all' },
          { label: t('damagedItems.reasons.DAMAGED'), value: 'DAMAGED' },
          { label: t('damagedItems.reasons.EXPIRED'), value: 'EXPIRED' },
          { label: t('damagedItems.reasons.BROKEN'), value: 'BROKEN' },
          { label: t('damagedItems.reasons.UNUSABLE'), value: 'UNUSABLE' },
          { label: t('damagedItems.reasons.LOST'), value: 'LOST' },
          { label: t('damagedItems.reasons.OTHER'), value: 'OTHER' },
        ]"
      />

      <Combobox
        v-model="filters.stock__warehouse"
        endpoint="warehouses/"
        option-label="name"
        option-value="id"
        name="stock__warehouse"
        :label="t('menu.warehouse')"
        :placeholder="t('damagedItems.filter.allWarehouses')"
      />

      <Select
        v-model="limit"
        name="limit"
        :label="t('damagedItems.filter.perPage')"
        :options="[
          { label: '20', value: 20 },
          { label: '50', value: 50 },
          { label: '100', value: 100 },
        ]"
      />
    </div>
  </form>
</template>

<script setup lang="ts">
import { onUnmounted, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import Combobox from "@/components/combobox/Combobox.vue";
import Select from "@/components/select/Select.vue";
import { useDamagedItemsStore } from "@/store/damagedItemsStore";

const { t } = useI18n();
const store = useDamagedItemsStore();
const limit = ref(20);
const filters = reactive({
  reason: "all",
  stock__warehouse: "",
});

let timer: ReturnType<typeof setTimeout> | undefined;

watch(
  [filters, limit],
  () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      const payload: Record<string, any> = {};
      if (filters.reason !== "all") payload.reason = filters.reason;
      if (filters.stock__warehouse) {
        payload.stock__warehouse = filters.stock__warehouse;
      }
      void store.applyFilters(payload, limit.value);
    }, 300);
  },
  { deep: true },
);

onUnmounted(() => {
  if (timer) clearTimeout(timer);
});
</script>
