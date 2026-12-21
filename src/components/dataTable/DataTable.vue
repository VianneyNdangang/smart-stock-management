<template>
  <div class="w-full min-w-0 space-y-4 font-sans">
    <!-- Barre supérieure : Recherche + Filtres + Actions -->
    <div
      v-if="searchable || $slots['header-actions'] || $slots.filters"
      class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <!-- Barre de recherche -->
      <div v-if="searchable" class="w-full sm:max-w-xs">
        <UInput
          v-model="searchQuery"
          type="search"
          icon="i-tabler-search"
          :placeholder="searchPlaceholder ?? t('datatable.search')"
          size="sm"
          class="w-full"
        >
          <template v-if="searchQuery" #trailing>
            <UButton
              type="button"
              color="neutral"
              variant="link"
              size="sm"
              icon="i-tabler-x"
              :aria-label="t('datatable.clearSearch')"
              @click="searchQuery = ''"
            />
          </template>
        </UInput>
      </div>

      <!-- Filtres personnalisés -->
      <div v-if="$slots.filters" class="flex flex-1 items-center gap-2 overflow-x-auto">
        <slot name="filters" />
      </div>

      <!-- Actions à droite (Boutons Export, Nouveau, etc.) -->
      <div v-if="$slots['header-actions']" class="flex shrink-0 items-center gap-2">
        <slot name="header-actions" />
      </div>
    </div>

    <!-- Conteneur Tableau -->
    <UCard variant="outline" :ui="{ header: 'px-4 py-3', body: 'p-0 sm:p-0', footer: 'p-0 sm:p-0' }">
      <template v-if="titleLabel" #header>
        <p class="text-md font-semibold text-toned md:text-lg">
          {{ t("datatable.listOf") }} {{ total }} {{ titleLabel }}.
        </p>
      </template>

      <div
        v-if="loading && rows.length === 0 && $slots.default"
        class="w-full"
      >
        <slot />
      </div>

      <div
        v-else-if="!loading && tableColumns.length === 0"
        class="mx-auto max-w-xs space-y-2 py-12 text-center text-muted"
      >
        <slot name="empty">
          <UIcon :name="emptyIcon" class="mx-auto size-8 text-dimmed" />
          <p class="font-medium text-default">{{ emptyTitleLabel }}</p>
          <p class="text-xs text-muted">{{ emptyDescriptionLabel }}</p>
        </slot>
      </div>

      <div
        v-else
        class="w-full min-w-0 overflow-auto"
        :style="{ maxHeight: maxH ? `${maxH}px` : undefined }"
      >
        <UTable
          :data="rows"
          :columns="tableColumns"
          :loading="loading"
          loading-color="secondary"
          :sticky="!!maxH"
          :ui="tableUi"
          :on-select="rowClickable ? handleRowSelect : undefined"
        >
          <!-- Header personnalisé avec tri pour chaque colonne -->
          <template
            v-for="(col, colIndex) in headers"
            :key="`header-${getColId(col, colIndex)}`"
            #[`${getColId(col,colIndex)}-header`]="headerContext"
          >
            <slot :name="`${col.accessor || getColId(col, colIndex)}-header`" v-bind="headerContext">
              <div
                class="inline-flex items-center gap-1.5"
                :class="[
                  isSortable(col)
                    ? 'cursor-pointer select-none transition-colors hover:text-highlighted'
                    : '',
                  col.textAlign === 'right'
                    ? 'w-full justify-end'
                    : col.textAlign === 'center'
                      ? 'w-full justify-center'
                      : 'justify-start',
                ]"
                @click="isSortable(col) && toggleSort(col.accessor)"
              >
                <span>{{ headerLabel(col) }}</span>
                <template v-if="isSortable(col)">
                  <UIcon
                    v-if="sortKey === col.accessor && sortDir === 'asc'"
                    name="i-tabler-arrow-up"
                    class="size-3.5 shrink-0 text-primary"
                  />
                  <UIcon
                    v-else-if="sortKey === col.accessor && sortDir === 'desc'"
                    name="i-tabler-arrow-down"
                    class="size-3.5 shrink-0 text-primary"
                  />
                  <UIcon
                    v-else
                    name="i-tabler-arrows-sort"
                    class="size-3.5 shrink-0 text-dimmed opacity-60"
                  />
                </template>
              </div>
            </slot>
          </template>

          <!-- Slots de cellules : supporte #[accessor] et #[accessor-cell] -->
          <template
            v-for="(col, colIndex) in headers"
            :key="`cell-${getColId(col, colIndex)}`"
            #[`${getColId(col,colIndex)}-cell`]="cellContext"
          >
            <slot
              :name="col.accessor || getColId(col, colIndex)"
              :row="cellContext.row.original"
              :value="getValue(cellContext.row.original, col.accessor)"
              :index="cellContext.row.index"
              :context="cellContext"
            >
              <slot
                :name="`${col.accessor || getColId(col, colIndex)}-cell`"
                :row="cellContext.row.original"
                :value="getValue(cellContext.row.original, col.accessor)"
                :index="cellContext.row.index"
                :context="cellContext"
              >
                <span
                  :class="[
                    col.textAlign === 'right'
                      ? 'block w-full text-right'
                      : col.textAlign === 'center'
                        ? 'block w-full text-center'
                        : 'text-left',
                    col.class || '',
                  ]"
                >
                  <CellContent :value="cellValue(col, cellContext.row.original)" />
                </span>
              </slot>
            </slot>
          </template>

          <!-- Slot État vide personnalisé -->
          <template #empty>
            <slot name="empty">
              <div class="mx-auto max-w-xs space-y-2 py-12 text-center text-muted">
                <UIcon :name="emptyIcon" class="mx-auto size-8 text-dimmed" />
                <p class="font-medium text-default">{{ emptyTitleLabel }}</p>
                <p class="text-xs text-muted">{{ emptyDescriptionLabel }}</p>
              </div>
            </slot>
          </template>

          <!-- Slot État de chargement personnalisé -->
          <template #loading>
            <slot name="loading">
              <div class="space-y-2 py-12 text-center text-muted">
                <UIcon name="i-tabler-loader-2" class="mx-auto size-7 animate-spin text-primary" />
                <p class="text-xs font-medium text-toned">{{ t("datatable.loading") }}</p>
              </div>
            </slot>
          </template>
        </UTable>
      </div>

      <!-- Barre de pagination inférieure -->
      <template v-if="total > 0" #footer>
        <div
          class="flex flex-col gap-3 bg-muted/50 p-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-4"
        >
          <i18n-t keypath="datatable.showing" tag="div" scope="global">
            <template #from>
              <strong class="text-highlighted">{{ from }}</strong>
            </template>
            <template #to>
              <strong class="text-highlighted">{{ to }}</strong>
            </template>
            <template #total>
              <strong class="text-highlighted">{{ total }}</strong>
            </template>
          </i18n-t>

          <Pagination
            :totalPages="props.totalPages"
            :hasNext="props.hasNext"
            :hasPrev="props.hasPrev"
            :page="props.page"
            @changePage="(p) => props.changePage?.(p)"
          />
        </div>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { computed, isVNode, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import type { TableColumn } from "@nuxt/ui";
import Pagination from "../pagination/Pagination.vue";
import type { TDatatableProps, TTableheaders } from "./type.ts";

// Colonne : tes champs existants + options facultatives
type Header = TTableheaders & { sortable?: boolean; class?: string };

interface Props extends TDatatableProps {
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Nombre d'éléments par page (pour « Affichage de X à Y ») */
  limit?: number;
  rowClickable?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: any;
}

const props = withDefaults(defineProps<Props>(), {
  records: () => [],
  loading: false,
  total: 0,
  page: 1,
  totalPages: 1,
  hasNext: false,
  hasPrev: false,
  searchable: false,
  limit: 10,
  rowClickable: false,
  emptyIcon: "i-tabler-table-off",
});

const emit = defineEmits<{
  /** Texte recherché (anti-rebond 300 ms) : à brancher sur les filtres de useFetchData */
  search: [query: string];
  /** Colonne triée et sens (null = tri retiré) : pour un tri côté serveur */
  sort: [key: string | null, direction: "asc" | "desc" | null];
  "row-click": [row: any, index: number];
}>();

const { t, te } = useI18n();

// Affiche une chaîne ou le VNode retourné par render()
const CellContent = (p: { value: unknown }) =>
  isVNode(p.value) ? p.value : String(p.value ?? "-");
CellContent.props = ["value"];

/* ============================
   TEXTES ET COMPTEURS
============================ */

const titleLabel = computed(() => {
  const key = props.title as string;
  if (!key) return "";
  return te(key) ? t(key) : key;
});

const emptyTitleLabel = computed(() => props.emptyTitle ?? t("datatable.noData"));
const emptyDescriptionLabel = computed(
  () => props.emptyDescription ?? t("datatable.emptyDescription"),
);

const from = computed(() => (props.total ? (props.page - 1) * props.limit + 1 : 0));
const to = computed(() =>
  Math.min(from.value + (props.records?.length ?? 0) - 1, props.total),
);



const searchQuery = ref("");
let searchTimer: ReturnType<typeof setTimeout>;

watch(searchQuery, (value) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => emit("search", value.trim()), 300);
});
onBeforeUnmount(() => clearTimeout(searchTimer));


const sortKey = ref<string | null>(null);
const sortDir = ref<"asc" | "desc">("asc");

// Toutes les colonnes sont triables, sauf si sortable === false ou sans accessor
const isSortable = (header: Header) => header.sortable !== false && !!header.accessor;

const toggleSort = (key: string) => {
  if (!key) return;
  if (sortKey.value !== key) {
    sortKey.value = key;
    sortDir.value = "asc";
  } else if (sortDir.value === "asc") {
    sortDir.value = "desc";
  } else {
    sortKey.value = null;
    sortDir.value = "asc";
  }
  emit("sort", sortKey.value, sortKey.value ? sortDir.value : null);
};

// Lit une valeur par chemin : "category.name" → row.category.name
const getValue = (row: any, path: string) => {
  if (!path) return undefined;
  return path.split(".").reduce((value, key) => value?.[key], row);
};

const rows = computed(() => {
  const data = props.records ?? [];
  const key = sortKey.value;
  if (!key) return data;

  const dir = sortDir.value === "asc" ? 1 : -1;
  return [...data].sort((a: any, b: any) => {
    const x = getValue(a, key);
    const y = getValue(b, key);
    if (x === y) return 0;
    if (x === null || x === undefined) return 1; // valeurs vides toujours en bas
    if (y === null || y === undefined) return -1;
    if (typeof x === "number" && typeof y === "number") return (x - y) * dir;
    return String(x).localeCompare(String(y), undefined, { numeric: true }) * dir;
  });
});

/* ============================
   COLONNES
============================ */

const headers = computed(() => props.headers as Header[]);

// Garantit un identifiant de colonne unique même si accessor est vide ou dupliqué
const columnIds = computed(() => {
  const counts = new Map<string, number>();
  return headers.value.map((header, index) => {
    const base = header.accessor || `col_${index}`;
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}_${index}`;
  });
});

const getColId = (_header: Header, index: number) => columnIds.value[index] ?? `col_${index}`;

const headerLabel = (header: Header) => {
  try {
    if (typeof header.name === "function") return (header.name as () => string)();
    return (header.name as string) ?? "";
  } catch {
    return "";
  }
};

const cellValue = (header: Header, row: any) =>
  header.render ? header.render(row) : (getValue(row, header.accessor) ?? "-");

// Le contenu des en-têtes et des cellules vient des slots du template
const tableColumns = computed<TableColumn<any>[]>(() =>
  headers.value.map((header, index) => ({
    id: getColId(header, index),
    accessorKey: header.accessor || getColId(header, index),
    header: headerLabel(header),
  })),
);

/* ============================
   UI / CLIC SUR LIGNE
============================ */

const tableUi = computed(() => ({
  root: "w-full",
  base: "min-w-full",
  th: "whitespace-nowrap",
  tr: props.rowClickable ? "cursor-pointer" : "",
}));

const handleRowSelect = (_event: Event, row: any) => {
  if (props.rowClickable && row?.original) emit("row-click", row.original, row.index);
};
</script>