<template>
  <div class="flex flex-col gap-4">
    <PageHeader
      :title="t('inventorySessions.title')"
      :subtitle="t('inventorySessions.subtitle')"
      :refresh="() => loadSessions(pagination?.page ?? 1)"
      :new="newSessionAction"
      :loading="loading"
    />

    <div class="flex flex-wrap items-center justify-end gap-3">
      <DataSommary
        :title="t('inventorySessions.summary.total')"
        :value="pagination?.total ?? 0"
        state="primary"
        :icon="IconClipboardCheck"
      />
      <DataSommary
        :title="t('inventorySessions.summary.inProgress')"
        :value="inProgressCount"
        state="warning"
        :icon="IconPlayerPlay"
      />
      <DataSommary
        :title="t('inventorySessions.summary.completed')"
        :value="completedCount"
        state="success"
        :icon="IconCheck"
      />
    </div>

    <FilterBar
      searchEndPoint="inventory/sessions/"
      searchProperty="reference"
      routeName="inventory_session_detail"
      @results="store.setSearchResults"
      @clear="() => loadSessions(1)"
    >
      <InventorySessionsFilter />
    </FilterBar>

    <DataTable
      :title="t('inventorySessions.tableTitle')"
      :records="sessions"
      :headers="headers"
      :total="pagination?.total"
      :loading="loading"
      :totalPages="pagination?.totalPages"
      :page="pagination?.page"
      :hasNext="pagination?.hasNext"
      :hasPrev="pagination?.hasPrev"
      :changePage="loadSessions"
    >
      <UsersTableSkeleton />
    </DataTable>
  </div>

  <CreateInventorySession
    :session="selectedSession"
    :isOpen="isCreateOpen"
    @close="closeModal"
    @saved="() => loadSessions(pagination?.page ?? 1)"
  />

  <DeleteData
    :action="handleDelete"
    :loading="loading"
    :id="selectedSession?.id"
    :name="selectedSession?.reference"
    :title="t('inventorySessions.deleteTitle')"
    :message="t('inventorySessions.deleteMessage')"
    :isOpen="isDeleteOpen"
    @close="closeDelete"
  />
</template>

<script setup lang="ts">
import { computed, h, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { useToast } from "@nuxt/ui/composables";
import {
  IconCheck,
  IconClipboardCheck,
  IconEdit,
  IconEye,
  IconPlayerPlay,
  IconPlus,
  IconTrash,
  IconX,
} from "@tabler/icons-vue";
import Badge from "@/components/badge/Badge.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import DataTable from "@/components/dataTable/DataTable.vue";
import type { TTableheaders } from "@/components/dataTable/type";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import FormateDate from "@/components/formateDate/FormateDate.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
import UsersTableSkeleton from "@/components/skeleton/UsersTableSkeleton.vue";
import DeleteData from "@/views/delateData/DeleteData.vue";
import CreateInventorySession from "./CreateInventorySession.vue";
import InventorySessionsFilter from "./InventorySessionsFilter.vue";
import { useInventorySessionStore } from "@/store/inventorySessionStore";

const router = useRouter();
const { t } = useI18n();
const toast = useToast();
const store = useInventorySessionStore();
const { sessions, loading, pagination } = storeToRefs(store);

const isCreateOpen = ref(false);
const isDeleteOpen = ref(false);
const selectedSession = ref<any>(null);

const inProgressCount = computed(
  () => sessions.value.filter((s) => s?.status === "IN_PROGRESS").length,
);
const completedCount = computed(
  () => sessions.value.filter((s) => s?.status === "COMPLETED").length,
);

const statusMap: Record<string, string> = {
  DRAFT: "neutral",
  IN_PROGRESS: "warning",
  COMPLETED: "success",
  CANCELLED: "danger",
};

const newSessionAction = computed(() => ({
  label: t("inventorySessions.new"),
  action: () => {
    selectedSession.value = null;
    isCreateOpen.value = true;
    return {};
  },
  icon: IconPlus,
}));

const loadSessions = async (page = 1) => {
  await store.fetchSessions(page);
};

const closeModal = () => {
  isCreateOpen.value = false;
  selectedSession.value = null;
};

const closeDelete = () => {
  isDeleteOpen.value = false;
  selectedSession.value = null;
};

const handleDelete = async () => {
  if (!selectedSession.value?.id) return;
  await store.deleteSession(selectedSession.value.id);
  closeDelete();
  await loadSessions(pagination.value.page);
};

const triggerStatusAction = async (
  row: any,
  action: "start" | "complete" | "cancel",
  label: string,
) => {
  try {
    await store.runSessionAction(row.id, action);
    toast.add({
      title: `Session ${label}`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
    await loadSessions(pagination.value.page);
  } catch {
    toast.add({
      title: "Action impossible sur cette session",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  }
};

const headers: TTableheaders[] = [
  { textAlign: "left", accessor: "reference", name: () => t("inventorySessions.columns.reference"), width: "20%" },
  {
    textAlign: "left",
    accessor: "status",
    name: () => t("inventorySessions.columns.status"),
    width: "15%",
    render: (record: any) => {
      const type = statusMap[record?.status] ?? "neutral";
      const message = record?.status ? t(`inventorySessions.status.${record.status}`) : "-";
      return h(Badge, { type, message });
    },
  },
  {
    textAlign: "left",
    accessor: "created_at",
    name: () => t("inventorySessions.columns.createdAt"),
    width: "20%",
    render: (record: any) =>
      record?.created_at ? h(FormateDate, { date: record.created_at }) : "-",
  },
  { textAlign: "left", accessor: "notes", name: () => t("inventorySessions.columns.notes"), width: "25%" },
  {
    textAlign: "right",
    accessor: "actions",
    name: () => t("inventorySessions.columns.actions"),
    width: "auto",
    render: (record: any) =>
      h("div", { class: "flex justify-end gap-2" }, [
        h(IconEye, {
          size: 18,
          title: "Comptages",
          class: "cursor-pointer text-(--secondary) hover:opacity-80",
          onClick: () => router.push(`/inventory-session/${record.id}`),
        }),
        record.status === "DRAFT"
          ? h(IconPlayerPlay, {
              size: 18,
              title: "Démarrer",
              class: "cursor-pointer text-(--success) hover:opacity-80",
              onClick: () => triggerStatusAction(record, "start", "démarrée"),
            })
          : null,
        record.status === "IN_PROGRESS"
          ? h(IconCheck, {
              size: 18,
              title: "Terminer",
              class: "cursor-pointer text-(--success) hover:opacity-80",
              onClick: () => triggerStatusAction(record, "complete", "terminée"),
            })
          : null,
        record.status === "DRAFT" || record.status === "IN_PROGRESS"
          ? h(IconX, {
              size: 18,
              title: "Annuler",
              class: "cursor-pointer text-(--warning) hover:opacity-80",
              onClick: () => triggerStatusAction(record, "cancel", "annulée"),
            })
          : null,
        h(IconEdit, {
          size: 18,
          title: "Modifier",
          class: "cursor-pointer text-(--text-primary) hover:text-blue-700",
          onClick: () => {
            selectedSession.value = record;
            isCreateOpen.value = true;
          },
        }),
        h(IconTrash, {
          size: 18,
          title: "Supprimer",
          class: "cursor-pointer text-(--danger) hover:text-red-700",
          onClick: () => {
            selectedSession.value = record;
            isDeleteOpen.value = true;
          },
        }),
      ]),
  },
];

onMounted(() => {
  void loadSessions(1);
});
</script>
