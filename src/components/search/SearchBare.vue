<template>
  <div class="flex w-full flex-col gap-1">
    <UFieldGroup class="w-full">
      <UInput
        v-model="searchQuery"
        type="search"
        icon="i-tabler-search"
        :placeholder="props.placeholder || t('datatable.filterPlaceholder')"
        class="w-full h-8"
        @keydown.enter.prevent="triggerImmediateSearch"
        @keydown.escape="clearSearch"
      >
        <template v-if="searchQuery" #trailing>
          <UButton
            type="button"
            color="neutral"
            variant="link"
            size="xs"
            icon="i-tabler-x"
            aria-label="Effacer la recherche"
            @click="clearSearch"
          />
        </template>
      </UInput>

      <UButton
        type="button"
        color="secondary"
        variant="solid"
        icon="i-tabler-search"
        :loading="loading"
        :aria-label="t('datatable.search')"
        @click="triggerImmediateSearch"
      >
        <span class="hidden sm:inline">{{ t('datatable.search') }}</span>
      </UButton>
    </UFieldGroup>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { apiClient } from "@/store/api.ts";
import { useI18n } from "vue-i18n";

const props = defineProps<{
  endpoint: string;
  property?: string;
  routeName?: string;
  placeholder?: string;
}>();

const emit = defineEmits<{
  (e: "search", query: string): void;
  (e: "results", data: any, query: string): void;
  (e: "clear"): void;
}>();

const { t } = useI18n();

const searchQuery = ref("");
const loading = ref(false);
let timeoutId: ReturnType<typeof setTimeout> | null = null;
let requestSequence = 0;

const executeSearch = async (query: string) => {
  const currentRequest = ++requestSequence;
  loading.value = true;
  emit("search", query);

  try {
    const endpoint = props.endpoint.replace(/^\/+/, "");
    const response = await apiClient.get(`/${endpoint}`, {
      params: { search: query },
    });
    if (currentRequest !== requestSequence) return;
    emit("results", response.data, query);
  } catch {
    if (currentRequest === requestSequence) {
      emit("results", { results: [], items: [], count: 0, total: 0, totalPages: 1, page: 1, hasNext: false, hasPrev: false }, query);
    }
  } finally {
    if (currentRequest === requestSequence) {
      loading.value = false;
    }
  }
};

watch(searchQuery, (raw) => {
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    requestSequence++;
    loading.value = false;
    emit("clear");
    return;
  }

  loading.value = true;
  timeoutId = setTimeout(() => {
    void executeSearch(trimmed);
  }, 350);
});

const triggerImmediateSearch = () => {
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  const trimmed = searchQuery.value.trim();
  if (!trimmed) return;
  void executeSearch(trimmed);
};

const clearSearch = () => {
  if (!searchQuery.value) return;
  searchQuery.value = "";
};

onBeforeUnmount(() => {
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
  }
});
</script>
