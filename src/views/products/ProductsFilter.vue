<template>
  <form @submit.prevent="onSubmit">
    <div
      class="flex flex-col md:flex-row justify-between items-end w-full gap-3"
    >
      <div
        class="flex flex-col md:flex-row justify-center md:justify-start items-center w-full pr-0 md:pr-6 gap-3"
      >
        <Select
          v-model="is_active"
          name="is_active"
          label="Status"
          placeholder="Sélectionnez un status"
          :options="[
            { label: 'All', value: 'all' },
            { label: 'Actif', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
          ]"
        />
        <Select
          v-model="is_perishable"
          name="is_perishable"
          label="Type"
          placeholder="Sélectionnez un type"
          :options="[
            { label: 'All', value: 'all' },
            { label: 'perishable', value: 'perishable' },
            { label: 'Non perishable', value: 'nonperishable' },
          ]"
        />
        <!-- <Combobox
          endpoint="products"
          optionLabel="name"
          optionValue="name"
          v-model="name"
          name="name"
          label="Product name"
          placeholder="Select a product name"
        /> -->
      </div>
      <div
        class="flex flex-col md:flex-row justify-center md:justify-end items-end gap-3 pl-0 md:pl-6 w-full md:w-1/3"
      >
        <Select
          v-model="limit"
          name="items"
          label="Limit per page"
          :options="[
            { label: '20', value: 20 },
            { label: '52', value: 52 },
            { label: '100', value: 100 },
            { label: '200', value: 200 },
          ]"
        />

        <!-- <Tooltip text="Filter" position="bottom"> -->
        <Button
          name="filter"
          type="submit"
          variant="secondary"
          label="Filter"
          :loading="loading"
          :icon="IconFilter"
          w="full"
        />
        <!-- </Tooltip> -->
      </div>
    </div>
  </form>
</template>
<script setup lang="ts">
import Button from "@/components/button/Button.vue";
import Select from "@/components/select/Select.vue";
// import Tooltip from "@/components/tooltip/Tooltip.vue";
import { filterProductSchema } from "@/handler/productsHandler";
import { useproductStore } from "@/store/productsStore";
import { IconFilter } from "@tabler/icons-vue";
import { toTypedSchema } from "@vee-validate/zod";
import { storeToRefs } from "pinia";
import { useForm } from "vee-validate";
import { ref, watch } from "vue";

const store = useproductStore();
const { pagination } = storeToRefs(store);

const { defineField, handleSubmit, values } = useForm({
  validationSchema: toTypedSchema(filterProductSchema),
  initialValues: {
    is_active: "all" ,
    name: "",
    is_perishable: "all",
    limit: pagination.value.limit,
  },
});
const [is_active] = defineField("is_active");
const [is_perishable] = defineField("is_perishable");
const [limit] = defineField("limit");

const loading = ref(false);

const applyFilters = async () => {
  loading.value = true;
  try {
    await store.filterProducts({ ...values });
  } finally {
    loading.value = false;
  }
};

watch([is_active, is_perishable, limit], () => {
  void applyFilters();
});

const onSubmit = handleSubmit(async () => {
  await applyFilters();
});
</script>
