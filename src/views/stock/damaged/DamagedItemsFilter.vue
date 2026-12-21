<template>
  <form class="w-full" @submit.prevent>
    <div class="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Select
        v-model="filters.reason"
        name="reason"
        label="Motif"
        :options="[
          { label: 'Tous', value: 'all' },
          { label: 'Avarié', value: 'DAMAGED' },
          { label: 'Périmé', value: 'EXPIRED' },
          { label: 'Cassé', value: 'BROKEN' },
          { label: 'Hors d\'usage', value: 'UNUSABLE' },
          { label: 'Perdu', value: 'LOST' },
          { label: 'Autre', value: 'OTHER' },
        ]"
      />

      <Combobox
        v-model="filters.stock__warehouse"
        endpoint="warehouses/"
        option-label="name"
        option-value="id"
        name="stock__warehouse"
        label="Entrepôt"
        placeholder="Tous les entrepôts"
      />

      <Select
        v-model="limit"
        name="limit"
        label="Par page"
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
import Combobox from "@/components/combobox/Combobox.vue";
import Select from "@/components/select/Select.vue";
import { useDamagedItemsStore } from "@/store/damagedItemsStore";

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
