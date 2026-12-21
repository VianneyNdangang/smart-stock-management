<template>
  <div class="flex flex-col gap-3">
    <PageHeader
      :title="t('menu.users')"
      :subtitle="t('users.subtitle')"
      :refresh="async() => {await userStore.fetchUsers()}"
      :new="newUser"
      :loading="userStore.loading"
    />
    <div class="overflow-x-scroll">
    <div v-if="summary" class="flex justify-center md:justify-end items-center flex-col md:flex-row gap-3">
      <DataSommary :title="t('users.summary.total')" :value="pagination.total" state="primary" :icon="IconUsers"/>
      <DataSommary :title="t('users.summary.admin')" :value="summary.total_admin" state="warning" :icon="IconSettings" />
      <DataSommary :title="t('users.summary.categoryManagers')" :value="summary.total_category_manager" state="warning" :icon="IconUserCog"/>
      <DataSommary :title="t('users.summary.footWorkers')" :value="summary.total_foot_worker" state="warning" :icon="IconWalk"/>
      <DataSommary :title="t('users.summary.active')" :value="summary.total_active" state="success" :icon="IconSettings" />
      <DataSommary :title="t('users.summary.inactive')" :value="summary.total_inactive" state="danger" :icon="IconSettings" />
    </div>
    </div>
    <div class="flex justify-end">
      <Button
        type="button"
        name="permission-groups"
        variant="secondary"
        color="neutral"
        icon="i-tabler-users-group"
        label="Groupes de droits"
        @click="isGroupsOpen = true"
      />
    </div>
    <div>
      <div class="flex w-full min-w-0">
        <!-- <Card v-if="userStore.loading">
          
        </Card> -->
        <DataTable
          :title="t('menu.users')"
          :records="users"
          :headers="header"
          :total="pagination?.total"
          :loading="userStore.loading"
          :totalPages="pagination?.totalPages"
          :page="pagination?.page"
          :hasNext="pagination?.hasNext"
          :hasPrev="pagination?.hasPrev"
          :changePage="handlePageChange"
        ><UsersTableSkeleton/></DataTable>
      </div>
    </div>
  </div>
  <CreateUser
    :user = "selectedUser"
    :isOpen="isCreateUser"
    @close="()=>{isCreateUser = false; selectedUser = null}"
  />
  <UserAccessModal
    :user="selectedUser"
    :isOpen="isUserAccess"
    @close="()=>{isUserAccess = false; selectedUser = null}"
  />
  <PermissionGroupsModal
    :isOpen="isGroupsOpen"
    @close="isGroupsOpen = false"
  />
  <DeleteData
    :action="handleDelete"
    :id="selectedUser?.id"
    :name="selectedUser?.username"
    message="Cette action supprimera définitivement cet utilisateur ainsi que les données qui lui sont associées. Cette opération est irréversible. Voulez-vous continuer ?"
    title="Supprimer l'utilisateur"
    :isOpen="isDeleteData"
    @close="()=>{isDeleteData = false; selectedUser = null}"
  />
</template>
<script setup lang="ts">
import { ref, onMounted, h } from "vue";
import { useUserStore } from "@/store/userStore";
import PageHeader from "@/components/molecules/PageHeader.vue";
import { IconEdit, IconSettings, IconShieldLock, IconTrash, IconUserCog, IconUserPlus, IconUsers, IconWalk } from "@tabler/icons-vue";
import DataTable from "@/components/dataTable/DataTable.vue";
import CreateUser from "./CreateUser.vue";
import UserAccessModal from "./UserAccessModal.vue";
import PermissionGroupsModal from "./PermissionGroupsModal.vue";
import Badge from "@/components/badge/Badge.vue";
import Button from "@/components/button/Button.vue";
import DataSommary from "@/components/dataSommary/DataSommary.vue";
import { storeToRefs } from "pinia";
import DeleteData from "../delateData/DeleteData.vue";
import Profile from "@/components/profile/Profile.vue";
import type { TTableheaders } from "@/components/dataTable/type.ts";
import UsersTableSkeleton from "@/components/skeleton/UsersTableSkeleton.vue";

import { formatRole } from "@/helpers/formateData.ts";
const isCreateUser = ref(false);
const isDeleteData = ref(false);
const isUserAccess = ref(false);
const isGroupsOpen = ref(false);
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const newUser = {
  label: t('users.new'),
  action: () => (isCreateUser.value = true),
  icon: IconUserPlus
};

const header: TTableheaders[] = [
  {
    textAlign: "left",
    accessor: "username",
    name: "",
    render: (record: any) => 
     
        h(Profile, {
          src: record.profileUrl,
          name: record?.username,
          email: record?.email,
          showName: true,
          size: "md",
        }),
       
    width: "20%",
  },
  {
    textAlign: "left",
    accessor: "first_name",
    name: () => t('users.columns.first_name'),
    render: (record: any) => (record?.first_name ? record?.first_name : "-"),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "last_name",
    name: () => t('users.columns.last_name'),
    render: (record: any) => (record?.last_name ? record?.last_name : "-"),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "email",
    name: () => t('users.columns.email'),
    render: (record: any) => (record?.email ? record?.email : "-"),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "role",
    name: () => t('users.columns.role'),
    render: (record: any) =>
         h(Badge, {
            type: "primary",
            message: formatRole(record.role, t) || "-"
          }),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "phone",
    name: () => t('users.columns.phone'),
    render: (record: any) => (record?.phone ? record?.phone : "-"),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "is_active",
    name: () => "Statut",
    render: (record: any) =>
      h(Badge, {
        type: record?.is_active !== false ? "success" : "danger",
        message: record?.is_active !== false ? "Actif" : "Inactif",
      }),
    width: "auto",
  },
  {
    textAlign: "left",
    accessor: "access",
    name: () => "Droits",
    render: (record: any) =>
      h("div", { class: "flex items-center gap-1.5 whitespace-nowrap" }, [
        h(Badge, {
          type: "primary",
          message: `${record?.groups?.length ?? 0} grp`,
        }),
        h(Badge, {
          type: "warning",
          message: `${record?.permissions?.length ?? 0} perm`,
        }),
      ]),
    width: "auto",
  },
  {
    textAlign: "right",
    accessor: "actions",
    name: () => t('users.columns.actions'),
    render: (record: any) =>
      h("div", { class: "flex justify-end gap-2" }, [
        h(IconShieldLock, {
          size: 18,
          title: "Droits et accès",
          class: "cursor-pointer text-(--secondary) hover:opacity-80",
          onClick: () => {
            selectedUser.value = record;
            isUserAccess.value = true;
          },
        }),
        h(IconEdit, {
          size: 18,
          class: "cursor-pointer text-(--text-primary) hover:text-blue-700",
          onClick: ()=>{
            selectedUser.value = record;
            isCreateUser.value = true;
          }
         
        }),
        h(IconTrash, {
          size: 18,
          class: "cursor-pointer text-(--danger) hover:text-red-700",
          onClick: ()=>{
            selectedUser.value = record;
            isDeleteData.value = true;
          }
        }),
      ]),
    width: "auto",
  },
];
const selectedUser = ref();
const userStore = useUserStore();
const { users, pagination, summary } = storeToRefs(userStore);

const handlePageChange = async (page: number) => {
  await userStore.fetchUsers(page);
};
const handleDelete = async () => {
  if (!selectedUser.value?.id) return;
  await userStore.deleteUser(selectedUser.value.id);
  await userStore.fetchUsers();
};
onMounted(async () => {
  await userStore.fetchUsers();
});

</script>
