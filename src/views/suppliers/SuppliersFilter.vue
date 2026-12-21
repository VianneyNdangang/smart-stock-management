<template>
  <form class="w-full" @submit.prevent>
    <div class="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Select
        v-model="filters.is_active"
        name="is_active"
        :label="t('suppliers.columns.status')"
        :options="[
          { label: t('suppliers.filter.all'), value: 'all' },
          { label: t('suppliers.filter.active'), value: 'true' },
          { label: t('suppliers.filter.inactive'), value: 'false' },
        ]"
      />

      <Input
        v-model="filters.city"
        type="text"
        name="city"
        :label="t('suppliers.filter.city')"
        :placeholder="t('suppliers.filter.cityPlaceholder')"
      />

      <Input
        v-model="filters.country"
        type="text"
        name="country"
        :label="t('suppliers.filter.country')"
        :placeholder="t('suppliers.filter.countryPlaceholder')"
      />

      <Select
        v-model="limit"
        name="limit"
        :label="t('suppliers.filter.perPage')"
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
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import { useSupplierStore } from "@/store/supplierStore";

const { t } = useI18n();
const store = useSupplierStore();
const limit = ref(20);
const filters = reactive({
  is_active: "all",
  city: "",
  country: "",
});

let timer: ReturnType<typeof setTimeout> | undefined;

watch(
  [filters, limit],
  () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      const payload: Record<string, any> = {};
      if (filters.is_active !== "all") {
        payload.is_active = filters.is_active === "true";
      }
      if (filters.city.trim()) payload.city = filters.city.trim();
      if (filters.country.trim()) payload.country = filters.country.trim();
      void store.applyFilters(payload, limit.value);
    }, 300);
  },
  { deep: true },
);

onUnmounted(() => {
  if (timer) clearTimeout(timer);
});
</script>
