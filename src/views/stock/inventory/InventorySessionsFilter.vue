<template>
  <form class="w-full" @submit.prevent>
    <div class="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Select
        v-model="filters.status"
        name="status"
        label="Statut"
        :options="[
          { label: 'Tous', value: 'all' },
          { label: 'Brouillon', value: 'DRAFT' },
          { label: 'En cours', value: 'IN_PROGRESS' },
          { label: 'Terminée', value: 'COMPLETED' },
          { label: 'Annulée', value: 'CANCELLED' },
        ]"
      />

      <Combobox
        v-model="filters.warehouse"
        endpoint="warehouses/"
        option-label="name"
        option-value="id"
        name="warehouse"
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
import { useInventorySessionStore } from "@/store/inventorySessionStore";

const store = useInventorySessionStore();
const limit = ref(20);
const filters = reactive({
  status: "all",
  warehouse: "",
});

let timer: ReturnType<typeof setTimeout> | undefined;

watch(
  [filters, limit],
  () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      const payload: Record<string, any> = {};
      if (filters.status !== "all") payload.status = filters.status;
      if (filters.warehouse) payload.warehouse = filters.warehouse;
      void store.applyFilters(payload, limit.value);
    }, 300);
  },
  { deep: true },
);

onUnmounted(() => {
  if (timer) clearTimeout(timer);
});
</script>
