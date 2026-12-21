<template>
  <UDashboardSearchButton
    :label="props.placeholder || t('datatable.filterPlaceholder')"
    :collapsed="props.collapsed"
    :kbds="props.shortcut ? ['meta', 'k'] : []"
    :variant="props.collapsed ? 'ghost' : 'outline'"
    :block="!props.collapsed"
    :class="
      props.collapsed
        ? ''
        : 'h-9.5 justify-between rounded-lg border-(--border) bg-(--background)/70 px-3 text-(--text-muted) shadow-2xs transition-all hover:border-(--primary)/40 hover:bg-(--hover) hover:text-(--text-primary)'
    "
    @click="open = true"
  />

  <UDashboardSearch
    v-model:open="open"
    v-model:search-term="searchQuery"
    :shortcut="props.shortcut"
    :placeholder="props.placeholder || t('datatable.filterPlaceholder')"
    :loading="loading"
    :color-mode="false"
    :groups="groups"
    :ui="{
      modal: 'sm:max-w-xl border border-(--border) bg-(--surface) shadow-2xl',
      input: '[&>input]:h-12 [&>input]:text-sm',
      group: 'p-2',
      label: 'px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)',
      item: 'rounded-lg px-2.5 py-2 my-0.5 transition-colors',
    }"
  >
    <template #item-leading="{ item }">
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-md bg-(--secondary)/12 text-(--secondary)"
      >
        <UIcon :name="item.icon || 'i-tabler-search'" class="size-4" />
      </span>
    </template>

    <template #item-trailing>
      <UIcon
        name="i-tabler-corner-down-left"
        class="size-3.5 shrink-0 text-(--text-muted) opacity-0 transition-opacity group-data-highlighted:opacity-100"
      />
    </template>

    <template #empty>
      <div class="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
        <template v-if="loading">
          <span class="flex size-11 items-center justify-center rounded-full bg-(--secondary)/10 text-(--secondary)">
            <UIcon name="i-tabler-loader-2" class="size-5 animate-spin" />
          </span>
          <p class="text-sm font-medium text-(--text-primary)">
            {{ t('datatable.loading') }}
          </p>
        </template>

        <template v-else-if="searchQuery.trim()">
          <p class="text-sm font-medium text-(--text-primary)">
            {{ t('datatable.noData') }}
          </p>
          <p class="max-w-xs truncate text-xs text-(--text-muted)">
            « {{ searchQuery.trim() }} »
          </p>
        </template>

        <template v-else>
          <span class="flex size-11 items-center justify-center rounded-full bg-(--primary)/10 text-(--primary)">
            <UIcon name="i-tabler-search" class="size-5" />
          </span>
          <p class="text-sm font-medium text-(--text-primary)">
            {{ t('datatable.search') }}
          </p>
          <p class="text-xs text-(--text-muted)">
            {{ props.placeholder || t('datatable.filterPlaceholder') }}
          </p>
        </template>
      </div>
    </template>
  </UDashboardSearch>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { apiClient } from "@/store/api.ts";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

const props = withDefaults(
  defineProps<{
    endpoint: string;
    property: string;
    routeName: string;
    placeholder?: string;
    collapsed?: boolean;
    shortcut?: string;
  }>(),
  {
    collapsed: false,
    shortcut: "",
  },
);

const router = useRouter();
const { t } = useI18n();

const open = ref(false);
const searchQuery = ref("");
const items = ref<any[]>([]);
const loading = ref(false);
let timeoutId: ReturnType<typeof setTimeout> | null = null;
let requestSequence = 0;

const groups = computed(() => [
  {
    id: props.endpoint,
    label: t("datatable.search"),
    ignoreFilter: true,
    items: items.value.map((item) => ({
      id: String(item.id),
      label: String(item[props.property] ?? ""),
      suffix: item.SKU || item.email || item.code || undefined,
      icon: "i-tabler-package",
      onSelect: () => handleNavigate(item?.id),
    })),
  },
]);

const handleSearch = async (query: string) => {
  const currentRequest = ++requestSequence;
  loading.value = true;
  try {
    const response = await apiClient(
      `/${props.endpoint}?search=${encodeURIComponent(query)}`,
    );
    if (currentRequest !== requestSequence) return;
    items.value = response.data?.results ?? response.data?.items ?? [];
  } catch {
    if (currentRequest === requestSequence) {
      items.value = [];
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
    items.value = [];
    loading.value = false;
    return;
  }

  loading.value = true;
  timeoutId = setTimeout(() => {
    void handleSearch(trimmed);
  }, 300);
});

watch(open, (isOpen) => {
  if (!isOpen) {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    searchQuery.value = "";
    items.value = [];
    loading.value = false;
  }
});

const handleNavigate = (param: string) => {
  if (!param) return;
  router.push({ name: props.routeName, params: { id: param } });
  open.value = false;
};

onBeforeUnmount(() => {
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
  }
});
</script>
