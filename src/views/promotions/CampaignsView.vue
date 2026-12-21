<template>
  <div class="flex flex-col gap-3 transition-all duration-300">
    <PageHeader
      :title="t(`menu.campaigns`)"
      :subtitle="t('campaigns.subtitle')"
      :refresh="
        async () => {
          await campaignStore.fetchCampaigns();
        }
      "
      :new="newCampaign"
      :loading="campaignStore.loading"
    />
    <div
      class="flex justify-center md:justify-end items-center flex-col md:flex-row gap-3"
    >
      <DataSommary
        :title="t(`campaigns.summary.total`)"
        :value="campaigns.length"
        state="primary"
        :icon="IconBrandCampaignmonitor"
      />
      <DataSommary
        :title="t(`campaigns.summary.active`)"
        :value="activecampaigns.length"
        state="success"
        :icon="IconPlanet"
      />
      <DataSommary
        :title="t(`campaigns.summary.nonActive`)"
        :value="noncampaigns.length"
        state="warning"
        :icon="IconPlanetOff"
      />
    </div>
    <FilterBar
      searchEndPoint="campaign"
      searchProperty="campaignName"
      routeName="campaign_detail"
      @results="campaignStore.setSearchResults"
      @clear="() => campaignStore.fetchCampaigns(1)"
    >
      <div class="w-full flex justify-end">
        <Button
          type="button"
          variant="ghost"
          name="RightSidebar"
          label="Filter"
          :icon="IconAdjustmentsHorizontalFilled"
          :click="
            () => {
              rSidebarStore.handleOpen();
            }
          "
        />
      </div>
      <!-- <CampaignsFilter /> -->
    </FilterBar>

    <div>
      <div class="flex flex-col gap-3">
        <DataTable
          :title="t('menu.campaigns')"
          :records="campaigns"
          :headers="header"
          :total="pagination?.total"
          :loading="campaignStore.loading"
          :totalPages="pagination?.totalPages"
          :page="pagination?.page"
          :hasNext="pagination?.hasNext"
          :hasPrev="pagination?.hasPrev"
          :changePage="handlePageChange"
        />
      </div>
    </div>
  </div>

  <RightSideBare>
    <CampaignsFilter />
  </RightSideBare>

  <CreateCampaign
    :isOpen="isCreateCampaign"
    @close="isCreateCampaign = false"
  />
</template>
<script setup lang="ts">
import { ref, onMounted, h, computed, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { useCampaignsStore } from "@/store/campaignsStore";
import PageHeader from "@/components/molecules/PageHeader.vue";
import {
  IconAdjustmentsHorizontalFilled,
  IconBrandCampaignmonitor,
  IconEye,
  IconPlanet,
  IconPlanetOff,
  IconPlus,
} from "@tabler/icons-vue";
import CreateCampaign from "./CreateCampaign.vue";
import DataTable from "@/components/dataTable/DataTable.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import FormateDate from "@/components/formateDate/FormateDate.vue";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";
import type { TTableheaders } from "@/components/dataTable/type.ts";
import FilterBar from "@/components/filterBar/FilterBar.vue";
import CampaignsFilter from "./CampaignsFilter.vue";
import { useRSidebarStore } from "@/store/rSideBareStore.ts";
import RightSideBare from "@/components/sideBar/RightSideBare.vue";
import Button from "@/components/button/Button.vue";
import { formatStatus } from "@/helpers/formateData.ts";
import Badge from "@/components/badge/Badge.vue";

const campaignStore = useCampaignsStore();
onMounted(async () => {
  await campaignStore.fetchCampaigns();
  isLoading.value = campaignStore.loading;
});
onUnmounted(() => {
  rSidebarStore.handleClose();
});

const {t} = useI18n()
const rSidebarStore = useRSidebarStore();
const { campaigns } = storeToRefs(campaignStore);
const { pagination } = storeToRefs(campaignStore);
const isLoading = ref<boolean>(false);
const isCreateCampaign = ref(false);
const router = useRouter();

const newCampaign = {
  label: t("campaigns.new"),
  action: () => (isCreateCampaign.value = true),
  icon: IconPlus,
};

const activecampaigns = computed(() =>
  campaigns.value?.filter((u: any) => u.active) ?? [],
);
const noncampaigns = computed(() =>
  campaigns.value?.filter((u: any) => !u.active) ?? [],
);

const handlePageChange = async (page: number) => {
  await campaignStore.fetchCampaigns(page);
};


const header: TTableheaders[] = [
  {
    textAlign: "left",
    accessor: "campaignName",
    name: () => t("campaigns.columns.campaignName"),
    render: (record: any) =>
      h(
        "p",
        { class: "text-(--text-primary) font-semibold whitespace-nowrap" },
        record?.campaignName ? record?.campaignName : "-",
      ),
    width: "30%",
  },
  {
    textAlign: "left",
    accessor: "typeName",
    name: () => t("campaigns.columns.type"),
    render: (record: any) =>
      h(
        "p",
        {
          class: "whitespace-nowrap",
        },
        record?.type?.typeName ? record?.type?.typeName : "-",
      ),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "status",
    name: () => t("sales.columns.status.title"),
    render: (record: any) =>
      h(Badge, {
        type: formatStatus(record?.status, t)?.color,
        message: formatStatus(record?.status, t)?.text || "-",
      }),
    width: "10%",
  },
  {
    textAlign: "left",
    accessor: "startDate",
    name: () => t("campaigns.columns.startDate"),
    render: (record: any) =>
      h(FormateDate, {
        class: "text-(--text-primary) text-sm font-semibold",
        date: record.startDate || "-",
      }),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "endDate",
    name: () => t("campaigns.columns.endDate"),
    render: (record: any) =>
      h(FormateDate, {
        class: "text-(--text-primary) text-sm font-semibold",
        date: record.endDate || "-",
      }),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "totalProducts",
    name: () => t("campaigns.columns.totalProducts"),
    render: (record: any) =>
      record?.totalProducts ? record?.totalProducts : "-",
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "created_at",
    name: () => t("campaigns.columns.created_at"),
    render: (record: any) =>
      h(FormateDate, {
        date: record.created_at || "-",
      }),
    width: "auto",
  },
  {
    textAlign: "right",
    accessor: "actions",
    name: () => t("campaigns.columns.actions"),
    render: (record: any) =>
      h("div", { class: "flex justify-end gap-2" }, [
        h(IconEye, {
          size: 18,
          class: "cursor-pointer text-(--text-primary) hover:text-blue-700",
          onClick: () => {
            router.push({ name: `campaign_detail`, params: { id: record.id } });
          },
        })
      ]),
    width: "auto",
  },
];
</script>
