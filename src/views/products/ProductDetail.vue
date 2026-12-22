<template>
  <div class="flex flex-col gap-5">
    <BackButton />

    <PageHeader
      :title="product?.name || 'Détails du produit'"
      :subtitle="product?.brand?.productBrandName || product?.brand?.brandName || ''"
      :refresh="() => loadProduct(String(route.params.id))"
      :new="newVariantAction"
      :loading="loading"
    />

    <!-- Fiche produit principale -->
    <Card>
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Galerie d'images -->
        <div class="flex flex-col gap-3 lg:col-span-5">
          <div
            class="flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-lg border border-(--border) bg-(--background)"
          >
            <img
              :src="selectedImage || '/images/glotelho.webp'"
              :alt="product?.name || 'Produit'"
              class="h-full w-full object-cover"
            />
          </div>

          <div
            v-if="galleryImages.length > 0"
            class="flex gap-2 overflow-x-auto pb-1"
          >
            <button
              v-for="(image, imageIndex) in galleryImages"
              :key="imageIndex"
              type="button"
              class="size-14 shrink-0 overflow-hidden rounded-md border transition"
              :class="
                selectedImage === image
                  ? 'border-(--secondary) ring-2 ring-(--secondary)/30'
                  : 'border-(--border) hover:border-(--primary)'
              "
              @click="selectedImage = image"
            >
              <img
                :src="image"
                :alt="`image ${imageIndex + 1}`"
                class="h-full w-full object-cover"
              />
            </button>
          </div>
        </div>

        <!-- Informations produit + variant actif -->
        <div class="flex flex-col gap-4 lg:col-span-7">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h1 class="text-2xl font-bold text-(--text-primary)">
                  {{ product?.name || "-" }}
                </h1>
                <Badge
                  :type="product?.is_perishable ? 'warning' : 'success'"
                  :message="product?.is_perishable ? 'Périssable' : 'Non périssable'"
                />
              </div>
              <div class="mt-1 flex flex-wrap items-center gap-3 text-xs text-(--text-muted)">
                <span v-if="product?.brand?.productBrandName || product?.brand?.brandName">
                  Marque :
                  <strong class="text-(--text-secondary)">
                    {{ product?.brand?.productBrandName || product?.brand?.brandName }}
                  </strong>
                </span>
                <span v-if="selectedVariant?.created_at || product?.created_at" class="flex items-center gap-1">
                  Créé le <FormateDate :date="selectedVariant?.created_at || product?.created_at" />
                </span>
              </div>
            </div>

            <div class="flex flex-wrap gap-1.5">
              <Badge
                v-for="category in product?.categories || []"
                :key="category.id ?? category.name"
                type="primary"
                :message="category?.name || '-'"
              />
            </div>
          </div>

          <Separator />

          <!-- Détails du variant sélectionné -->
          <div v-if="selectedVariant" class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-semibold uppercase tracking-wider text-(--secondary)">
                Variant sélectionné
              </span>
              <div class="w-full sm:w-64">
                <Select v-model="index" name="items" :options="options" />
              </div>
            </div>

            <dl class="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-3">
              <div>
                <dt class="text-xs text-(--text-muted)">SKU</dt>
                <dd class="font-medium text-(--text-primary)">
                  {{ selectedVariant?.sku || "-" }}
                </dd>
              </div>
              <div>
                <dt class="text-xs text-(--text-muted)">Prix</dt>
                <dd class="font-semibold text-(--text-primary)">
                  <FormatePrice :price="selectedVariant?.price" />
                </dd>
              </div>
              <div>
                <dt class="text-xs text-(--text-muted)">Unités</dt>
                <dd class="font-medium text-(--text-primary)">
                  {{ selectedVariant?.units ?? "-" }}
                </dd>
              </div>
            </dl>

            <div
              v-if="selectedVariant?.attributes?.length"
              class="flex flex-wrap gap-2 pt-1"
            >
              <Badge
                v-for="(attr, key) in selectedVariant.attributes"
                :key="key"
                type="neutral"
                :message="`${attr.attribute} : ${attr.value}`"
              />
            </div>
          </div>

          <Separator />

          <!-- Description & Spécifications -->
          <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
                Description
              </p>
              <p class="mt-1 text-(--text-secondary)">
                {{ product?.description || "Aucune description disponible." }}
              </p>
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
                Spécifications
              </p>
              <p class="mt-1 text-(--text-secondary)">
                {{ product?.specification || "Aucune spécification disponible." }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>

    <!-- Gestion des variants -->
    <Card>
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold text-(--text-primary)">
              Variants du produit ({{ variants.length }})
            </h2>
            <p class="text-xs text-(--text-muted)">
              {{ t('variants.subtitle') }}
            </p>
          </div>
          <Button
            type="button"
            name="add-variant"
            variant="primary"
            color="secondary"
            icon="i-tabler-plus"
            :label="t('variants.add')"
            @click="openCreateVariant"
          />
        </div>

        <SimpleTable
          :data="variants"
          :columns="variantColumns"
          :selected-index="index"
          :loading="loading"
          :empty-title="t('variants.emptyTitle')"
          :empty-message="t('variants.emptyMessage')"
          @select="(idx) => selectVariant(idx)"
        >
          <template #name-cell="{ row }">
            <span class="font-medium text-(--text-primary)">
              {{ row.original.name || "-" }}
            </span>
          </template>

          <template #sku-cell="{ row }">
            <span class="text-(--text-secondary)">
              {{ row.original.sku || "-" }}
            </span>
          </template>

          <template #attributes-cell="{ row }">
            <div class="flex flex-wrap gap-1">
              <Badge
                v-for="(attr, aIdx) in row.original.attributes || row.original.attribute_values || []"
                :key="aIdx"
                type="neutral"
                :message="`${attr.attribute}: ${attr.value}`"
              />
              <span
                v-if="!(row.original.attributes?.length || row.original.attribute_values?.length)"
                class="text-xs text-(--text-muted)"
              >
                -
              </span>
            </div>
          </template>

          <template #price-cell="{ row }">
            <span class="font-medium">
              <FormatePrice :price="row.original.price" />
            </span>
          </template>

          <template #is_active-cell="{ row }">
            <Badge
              :type="row.original.is_active !== false ? 'success' : 'danger'"
              :message="row.original.is_active !== false ? t('variants.active') : t('variants.inactive')"
            />
          </template>

          <template #actions-cell="{ row }">
            <div class="flex justify-end gap-1" @click.stop>
              <Button
                type="button"
                :name="`edit-variant-${row.index}`"
                variant="ghost"
                color="neutral"
                size="xs"
                icon="i-tabler-edit"
                aria-label="Modifier le variant"
                @click="openEditVariant(row.original)"
              />
              <Button
                type="button"
                :name="`toggle-variant-${row.index}`"
                variant="ghost"
                :color="row.original.is_active !== false ? 'error' : 'success'"
                size="xs"
                :icon="row.original.is_active !== false ? 'i-tabler-ban' : 'i-tabler-circle-check'"
                :aria-label="row.original.is_active !== false ? 'Désactiver le variant' : 'Réactiver le variant'"
                @click="confirmToggleVariant(row.original)"
              />
            </div>
          </template>
        </SimpleTable>
      </div>
    </Card>

    <!-- Analyse IA / Alertes stock -->
    <Card>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-(--text-primary)">
            Analyse de stock
          </h2>
          <p class="text-xs text-(--text-muted)">
            Recalculer les recommandations et alertes pour ce produit
          </p>
        </div>
        <Button
          name="analysing"
          type="button"
          variant="secondary"
          color="secondary"
          icon="i-tabler-analyze"
          label="Analyser"
          :loading="analysLoading"
          @click="handleAnalyst"
        />
      </div>

      <div v-if="messages.length > 0" class="mt-4 flex flex-col gap-2">
        <AlertMessage
          v-for="(item, mIdx) in messages"
          :key="mIdx"
          :message="item.message"
          :title="item.title"
          :type="item.type"
        />
      </div>
    </Card>

    <!-- KPIs & Graphiques -->
    <section class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <DataSommary
        title="Stock total"
        :value="totalStockUnits"
        state="primary"
        :icon="IconPackages"
      />
      <DataSommary
        title="Variants"
        :value="variants.length"
        state="warning"
        :icon="IconVersions"
      />
      <DataSommary
        title="Entrepôts"
        :value="stocks.length"
        state="success"
        :icon="IconBuildingWarehouse"
      />
    </section>

    <section class="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <Card class="lg:col-span-2">
        <div class="flex h-80 items-center justify-center">
          <Spiner v-if="salesLoading" size="lg" />
          <LineChart
            v-else-if="monthlySalesData.values.length > 0"
            title="Évolution des ventes par mois"
            :data="monthlySalesData"
          />
          <EmptyState v-else title="Aucune donnée" message="" />
        </div>
      </Card>

      <Card>
        <div class="flex h-80 items-center justify-center">
          <Spiner v-if="loading" size="lg" />
          <DoughnutChart
            v-else-if="stockByWarehouseData.values.length > 0"
            title="Quantité en stock par magasin"
            :data="stockByWarehouseData"
          />
          <EmptyState v-else title="Aucune donnée" message="" />
        </div>
      </Card>
    </section>

    <Card v-if="salesByWarehouseData.values.length > 0">
      <div class="flex h-80 items-center justify-center">
        <BarChart :data="salesByWarehouseData" />
      </div>
    </Card>
  </div>

  <CreateVariantModal
    :product-id="String(route.params.id)"
    :variant="editingVariant"
    :is-open="isVariantModalOpen"
    @close="() => { isVariantModalOpen = false; editingVariant = null; }"
    @saved="() => loadProduct(String(route.params.id))"
  />

  <Modal
    v-model="isToggleVariantOpen"
    :title="
      togglingVariant?.is_active !== false
        ? 'Désactiver le variant'
        : 'Réactiver le variant'
    "
    :description="
      togglingVariant?.is_active !== false
        ? `Voulez-vous désactiver le variant ${togglingVariant?.name ?? ''} ?`
        : `Voulez-vous réactiver le variant ${togglingVariant?.name ?? ''} ?`
    "
    :icon="togglingVariant?.is_active !== false ? 'i-tabler-ban' : 'i-tabler-circle-check'"
    :confirm-label="togglingVariant?.is_active !== false ? 'Désactiver' : 'Réactiver'"
    :ui="{ content: 'sm:max-w-md' }"
    @confirm="handleToggleVariant"
    @close="togglingVariant = null"
  />
</template>

<script setup lang="ts">
import AlertMessage from "@/components/alertMessages/AlertMessage.vue";
import BackButton from "@/components/backbutton/BackButton.vue";
import Badge from "@/components/badge/Badge.vue";
import Button from "@/components/button/Button.vue";
import Card from "@/components/card/Card.vue";
import BarChart from "@/components/charts/BarChart.vue";
import DoughnutChart from "@/components/charts/DoughnutChart.vue";
import LineChart from "@/components/charts/LineChart.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import FormateDate from "@/components/formateDate/FormateDate.vue";
import FormatePrice from "@/components/formatePrice/FormatePrice.vue";
import Modal from "@/components/molecules/Modal.vue";
import PageHeader from "@/components/molecules/PageHeader.vue";
import Select from "@/components/select/Select.vue";
import Separator from "@/components/separator/Separator.vue";
import Spiner from "@/components/spiner/Spiner.vue";
import SimpleTable from "@/components/dataTable/SimpleTable.vue";
import type { TableColumn } from "@nuxt/ui";
import CreateVariantModal from "./CreateVariantModal.vue";
import {
  formatAlertMessage,
  type AlertMessageType,
} from "@/helpers/formateData";
import { apiClient } from "@/store/api";
import { useToast } from "@nuxt/ui/composables";
import {
  IconBuildingWarehouse,
  IconPackages,
  IconPlus,
  IconVersions,
} from "@tabler/icons-vue";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const route = useRoute();
const { t } = useI18n();
const toast = useToast();

const product = ref<any>();
const stocks = ref<any[]>([]);
const index = ref<number>(0);
const salesGraph = ref<any[]>([]);
const selectedImage = ref<string>("");
const messages = ref<AlertMessageType[]>([]);

const loading = ref(false);
const analysLoading = ref(false);
const salesLoading = ref(false);

const isVariantModalOpen = ref(false);
const editingVariant = ref<any>(null);
const isToggleVariantOpen = ref(false);
const togglingVariant = ref<any>(null);

const variants = computed<any[]>(() => product.value?.variants ?? []);
const selectedVariant = computed(() => variants.value[index.value]);

const galleryImages = computed<string[]>(() => {
  const raw = selectedVariant.value?.images ?? [];
  return raw
    .map((img: any) => (typeof img === "string" ? img : (img?.image ?? img?.url ?? "")))
    .filter(Boolean);
});

const options = computed<{ label: string; value: number }[]>(() =>
  variants.value.map((element: any, idx: number) => ({
    label: element.name || element.sku || `Variant ${idx + 1}`,
    value: idx,
  })),
);

const variantColumns: TableColumn<any>[] = [
  { accessorKey: "name", header: "Nom" },
  { accessorKey: "sku", header: "SKU" },
  { id: "attributes", header: "Attributs" },
  { accessorKey: "price", header: "Prix" },
  { accessorKey: "is_active", header: "Statut" },
  {
    id: "actions",
    header: "Actions",
    meta: { class: { th: "text-right" } },
  },
];

const totalStockUnits = computed(() =>
  stocks.value.reduce((sum, item: any) => sum + Number(item?.totalUnits ?? 0), 0),
);

const newVariantAction = {
  label: "Nouveau variant",
  action: () => {
    openCreateVariant();
    return {};
  },
  icon: IconPlus,
};

const selectVariant = (idx: number) => {
  index.value = idx;
  selectedImage.value = galleryImages.value[0] || product.value?.image || "";
};

const openCreateVariant = () => {
  editingVariant.value = null;
  isVariantModalOpen.value = true;
};

const openEditVariant = (variant: any) => {
  editingVariant.value = variant;
  isVariantModalOpen.value = true;
};

const confirmToggleVariant = (variant: any) => {
  togglingVariant.value = variant;
  isToggleVariantOpen.value = true;
};

const handleToggleVariant = async () => {
  const productId = String(route.params.id);
  const variantId = togglingVariant.value?.id;
  if (!productId || !variantId) return;
  const nextActive = !(togglingVariant.value?.is_active !== false);
  try {
    await apiClient.patch(`/products/${productId}/variants/${variantId}/`, {
      is_active: nextActive,
    });
    toast.add({
      title: nextActive ? "Variant réactivé" : "Variant désactivé",
      color: "success",
      icon: "i-tabler-circle-check",
    });
    isToggleVariantOpen.value = false;
    togglingVariant.value = null;
    await loadProduct(productId);
  } catch {
    toast.add({
      title: "Impossible de modifier le statut de ce variant",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  }
};

const loadProduct = async (id: string) => {
  if (!id) return;
  loading.value = true;
  try {
    const [productResponse, stockResponse] = await Promise.all([
      apiClient.get(`/products/${id}/`),
      apiClient.get(`/stock/product/${id}`).catch(() => ({ data: [] })),
    ]);
    product.value = productResponse.data;
    stocks.value = Array.isArray(stockResponse.data) ? stockResponse.data : [];

    // Si la fiche produit ne contient pas les variants, on les récupère via l'endpoint dédié
    if (!product.value?.variants) {
      const variantsRes = await apiClient
        .get(`/products/${id}/variants/`)
        .catch(() => ({ data: { results: [] } }));
      product.value = {
        ...product.value,
        variants: variantsRes.data?.results ?? variantsRes.data ?? [],
      };
    }

    if (index.value >= variants.value.length) {
      index.value = 0;
    }
    selectedImage.value = galleryImages.value[0] || product.value?.image || "";
  } finally {
    loading.value = false;
  }
};

const handleAnalyst = async () => {
  analysLoading.value = true;
  try {
    const response = await apiClient.get(
      `stock-alert/product/${route.params.id}/recalculate`,
    );
    messages.value = (response.data ?? []).map(formatAlertMessage);
  } catch {
    toast.add({
      title: "Impossible d'analyser ce produit",
      color: "error",
      icon: "i-tabler-alert-circle",
    });
  } finally {
    analysLoading.value = false;
  }
};

watch(
  () => route.params.id,
  async (newId) => {
    if (!newId) return;
    index.value = 0;
    await loadProduct(String(newId));
  },
  { immediate: true },
);

const stockByWarehouseData = computed(() => ({
  labels: stocks.value.map((element: any) => element.name),
  values: stocks.value.map((element: any) => Number(element.totalUnits ?? 0)),
}));

const monthlySalesData = computed(() => ({
  labels: salesGraph.value.map((item: any) => item.date),
  values: salesGraph.value.map((item: any) => Number(item.totalQuantity ?? 0)),
}));

const salesByWarehouseData = computed(() => {
  const data = {
    labels: [] as string[],
    values: [] as number[],
  };
  for (let i = 0; i < salesGraph.value.length; i++) {
    const label = salesGraph.value[i]?.name;
    const idx = data.labels.indexOf(label);
    const quantity = Number(salesGraph.value[i]?.totalQuantity) || 0;
    if (idx === -1) {
      data.labels.push(label);
      data.values.push(quantity);
    } else {
      data.values[idx] += quantity;
    }
  }
  return data;
});
</script>
