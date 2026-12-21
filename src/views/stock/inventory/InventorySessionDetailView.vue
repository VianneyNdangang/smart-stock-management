<template>
  <div class="flex flex-col gap-5">
    <BackButton />

    <PageHeader
      :title="session?.reference || 'Session d\'inventaire'"
      :subtitle="session?.notes || ''"
      :refresh="loadData"
      :new="newCountAction"
      :loading="countsLoading"
    />

    <div class="flex flex-wrap items-center justify-end gap-3">
      <DataSommary
        title="Articles comptés"
        :value="counts.length"
        state="primary"
        :icon="IconListCheck"
      />
      <DataSommary
        title="Quantité théorique"
        :value="totalTheoretical"
        state="warning"
        :icon="IconPackages"
      />
      <DataSommary
        title="Quantité physique"
        :value="totalPhysical"
        state="success"
        :icon="IconChecks"
      />
      <DataSommary
        title="Écart total"
        :value="totalDifference"
        :state="totalDifference === 0 ? 'success' : 'danger'"
        :icon="IconScale"
      />
    </div>

    <Card v-if="session">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <p class="text-xs text-(--text-muted)">Statut</p>
            <Badge
              :type="statusConfig.type"
              :message="statusConfig.label"
            />
          </div>
          <div>
            <p class="text-xs text-(--text-muted)">Démarrée le</p>
            <p class="font-medium text-(--text-primary)">
              <FormateDate v-if="session.started_at" :date="session.started_at" />
              <span v-else>-</span>
            </p>
          </div>
          <div>
            <p class="text-xs text-(--text-muted)">Terminée le</p>
            <p class="font-medium text-(--text-primary)">
              <FormateDate v-if="session.completed_at" :date="session.completed_at" />
              <span v-else>-</span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <Button
            v-if="session.status === 'DRAFT'"
            type="button"
            name="start-session"
            variant="primary"
            color="secondary"
            icon="i-tabler-player-play"
            label="Démarrer"
            @click="runAction('start', 'démarrée')"
          />
          <Button
            v-if="session.status === 'IN_PROGRESS'"
            type="button"
            name="complete-session"
            variant="primary"
            color="success"
            icon="i-tabler-check"
            label="Terminer"
            @click="runAction('complete', 'terminée')"
          />
          <Button
            v-if="session.status === 'DRAFT' || session.status === 'IN_PROGRESS'"
            type="button"
            name="cancel-session"
            variant="secondary"
            color="error"
            icon="i-tabler-x"
            label="Annuler"
            @click="runAction('cancel', 'annulée')"
          />
        </div>
      </div>
    </Card>

    <Card>
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold text-(--text-primary)">
              Comptages ({{ counts.length }})
            </h2>
            <p class="text-xs text-(--text-muted)">
              Comparaison entre quantités théoriques et quantités physiques
            </p>
          </div>
          <Button
            type="button"
            name="add-count"
            variant="primary"
            color="secondary"
            icon="i-tabler-plus"
            label="Ajouter un comptage"
            @click="openCreate"
          />
        </div>

        <SimpleTable
          :data="counts"
          :columns="columns"
          :loading="countsLoading"
          :selectable="false"
          empty-title="Aucun comptage"
          empty-message="Ajoutez un comptage physique pour cette session."
        >
          <template #difference-cell="{ row }">
            <Badge
              :type="
                row.original.difference === 0
                  ? 'success'
                  : row.original.difference > 0
                    ? 'primary'
                    : 'danger'
              "
              :message="
                row.original.difference > 0
                  ? `+${row.original.difference}`
                  : String(row.original.difference ?? 0)
              "
            />
          </template>

          <template #actions-cell="{ row }">
            <div class="flex justify-end gap-1">
              <Button
                type="button"
                :name="`edit-count-${row.index}`"
                variant="ghost"
                color="neutral"
                size="xs"
                icon="i-tabler-edit"
                aria-label="Modifier"
                @click="openEdit(row.original)"
              />
              <Button
                type="button"
                :name="`delete-count-${row.index}`"
                variant="ghost"
                color="error"
                size="xs"
                icon="i-tabler-trash"
                aria-label="Supprimer"
                @click="confirmDelete(row.original)"
              />
            </div>
          </template>
        </SimpleTable>
      </div>
    </Card>
  </div>

  <CreateInventoryCount
    :inventory-id="sessionId"
    :count="selectedCount"
    :is-open="isModalOpen"
    @close="isModalOpen = false"
    @saved="loadData"
  />

  <DeleteData
    :action="handleDelete"
    :loading="countsLoading"
    :id="selectedCount?.id"
    :name="selectedCount?.stock"
    title="Supprimer le comptage"
    message="Voulez-vous supprimer cette ligne de comptage ?"
    :isOpen="isDeleteOpen"
    @close="isDeleteOpen = false"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import type { TableColumn } from "@nuxt/ui";
import { useToast } from "@nuxt/ui/composables";
import { IconChecks, IconListCheck, IconPackages, IconPlus, IconScale } from "@tabler/icons-vue";
import BackButton from "@/components/backbutton/BackButton.vue";
import Badge from "@/components/badge/Badge.vue";
import Button from "@/components/button/Button.vue";
import Card from "@/components/card/Card.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import SimpleTable from "@/components/dataTable/SimpleTable.vue";
import FormateDate from "@/components/formateDate/FormateDate.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
import DeleteData from "@/views/delateData/DeleteData.vue";
import CreateInventoryCount from "./CreateInventoryCount.vue";
import { useInventorySessionStore } from "@/store/inventorySessionStore";

const route = useRoute();
const toast = useToast();
const store = useInventorySessionStore();
const { counts, countsLoading } = storeToRefs(store);

const sessionId = computed(() => String(route.params.id ?? ""));
const session = ref<any>(null);
const selectedCount = ref<any>(null);
const isModalOpen = ref(false);
const isDeleteOpen = ref(false);

const statusMap: Record<string, { label: string; type: string }> = {
  DRAFT: { label: "Brouillon", type: "neutral" },
  IN_PROGRESS: { label: "En cours", type: "warning" },
  COMPLETED: { label: "Terminée", type: "success" },
  CANCELLED: { label: "Annulée", type: "danger" },
};

const totalTheoretical = computed(() =>
  counts.value.reduce((sum, c) => sum + Number(c?.theoretical_quantity ?? 0), 0),
);
const totalPhysical = computed(() =>
  counts.value.reduce((sum, c) => sum + Number(c?.physical_quantity ?? 0), 0),
);
const totalDifference = computed(() =>
  counts.value.reduce((sum, c) => sum + Number(c?.difference ?? 0), 0),
);

const statusConfig = computed(
  () =>
    statusMap[session.value?.status] ?? {
      label: session.value?.status || "-",
      type: "neutral",
    },
);

const columns: TableColumn<any>[] = [
  { accessorKey: "stock", header: "Stock ID" },
  { accessorKey: "theoretical_quantity", header: "Théorique" },
  { accessorKey: "physical_quantity", header: "Physique" },
  { accessorKey: "difference", header: "Écart" },
  { accessorKey: "notes", header: "Notes" },
  {
    id: "actions",
    header: "Actions",
    meta: { class: { th: "text-right" } },
  },
];

const openCreate = () => {
  selectedCount.value = null;
  isModalOpen.value = true;
};

const openEdit = (item: any) => {
  selectedCount.value = item;
  isModalOpen.value = true;
};

const confirmDelete = (item: any) => {
  selectedCount.value = item;
  isDeleteOpen.value = true;
};

const newCountAction = {
  label: "Ajouter un comptage",
  action: () => {
    openCreate();
    return {};
  },
  icon: IconPlus,
};

const loadData = async () => {
  if (!sessionId.value) return;
  const [sess] = await Promise.all([
    store.fetchSession(sessionId.value),
    store.fetchCounts(sessionId.value),
  ]);
  session.value = sess;
};

const runAction = async (
  action: "start" | "complete" | "cancel",
  label: string,
) => {
  if (!sessionId.value) return;
  try {
    await store.runSessionAction(sessionId.value, action);
    toast.add({
      title: `Session ${label}`,
      color: "success",
      icon: "i-tabler-circle-check",
    });
    await loadData();
  } catch {
    toast.add({
      title: "Action impossible sur cette session",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  }
};

const handleDelete = async () => {
  if (!selectedCount.value?.id || !sessionId.value) return;
  await store.deleteCount(sessionId.value, selectedCount.value.id);
  isDeleteOpen.value = false;
  await loadData();
};

onMounted(() => {
  void loadData();
});
</script>
