import { defineStore } from "pinia";
import { apiClient } from "@/store/api.ts";
import { computed, ref } from "vue";
import useFetchData from "@/hooks/request";

export interface PermissionItem {
  id: number;
  name: string;
}

export interface PermissionGroup {
  id: number;
  name: string;
  permissions: PermissionItem[];
}

export const useUserStore = defineStore("users", () => {
  const page = ref(1);
  const permissions = ref<PermissionItem[]>([]);
  const groups = ref<PermissionGroup[]>([]);
  const accessLoading = ref(false);

  const { data, fetchData, pagination, loading, summary } = useFetchData({
    limit: 10,
    page,
    url: "users/",
  });

  const users = computed(() => data.value);

  const fetchUsers = async (newPage?: number) => {
    if (newPage) {
      page.value = newPage;
    }
    await fetchData();
  };

  const fetchPermissions = async () => {
    const response = await apiClient.get("/users/permissions/");
    permissions.value = Array.isArray(response.data)
      ? response.data
      : (response.data?.results ?? response.data?.items ?? []);
  };

  const fetchGroups = async () => {
    const response = await apiClient.get("/users/permissions-groups/");
    groups.value = Array.isArray(response.data)
      ? response.data
      : (response.data?.results ?? response.data?.items ?? []);
  };

  const saveGroup = async (
    payload: { name: string; permission_ids: number[] },
    id?: number,
  ) => {
    accessLoading.value = true;
    try {
      await apiClient({
        method: id ? "PATCH" : "POST",
        url: id
          ? `/users/permissions-groups/${id}`
          : `/users/permissions-groups/`,
        data: payload,
      });
      await fetchGroups();
    } finally {
      accessLoading.value = false;
    }
  };

  const updateUserAccess = async (
    id: string,
    payload: {
      role?: string;
      is_active?: boolean;
      warehouse_id?: string | null;
      group_ids?: number[];
      permission_ids?: number[];
    },
  ) => {
    accessLoading.value = true;
    try {
      await apiClient.patch(`/users/${id}/`, payload);
    } finally {
      accessLoading.value = false;
    }
  };

  const createUser = async (newUser: any, id?: string) => {
    const data: Record<string, any> = {
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      username: newUser.username,
      password: newUser.password,
      role: newUser.role,
      email: newUser.email,
      phone: newUser.phone,
    };
    if (newUser.warehouse_id) data.warehouse_id = newUser.warehouse_id;
    if (newUser.group_ids) data.group_ids = newUser.group_ids;
    if (newUser.permission_ids) data.permission_ids = newUser.permission_ids;
    if (typeof newUser.is_active === "boolean") data.is_active = newUser.is_active;

    if (id && !newUser.password) {
      delete data.password;
    }

    if (newUser.avatar instanceof File) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, val]) => {
        if (val === undefined || val === null) return;
        if (Array.isArray(val)) {
          val.forEach((v) => formData.append(key, String(v)));
        } else {
          formData.append(key, String(val));
        }
      });
      formData.append("avatar", newUser.avatar);
      await apiClient({
        method: id ? "PATCH" : "POST",
        url: id ? `/users/${id}/` : `/users/`,
        data: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });
      return;
    }

    await apiClient({
      method: id ? "PATCH" : "POST",
      url: id ? `/users/${id}/` : `/users/`,
      data,
    });
  };

  return {
    fetchUsers,
    users,
    loading,
    accessLoading,
    permissions,
    groups,
    fetchPermissions,
    fetchGroups,
    saveGroup,
    updateUserAccess,
    createUser,
    pagination,
    summary,
  };
}, {
  persist: {
    pick: ["permissions", "groups"],
  },
});
