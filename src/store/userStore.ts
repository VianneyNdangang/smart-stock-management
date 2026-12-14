import { defineStore } from "pinia";
import { apiClient } from "@/store/api.ts";
import { computed, ref } from "vue";
import useFetchData from "@/hooks/request";

export const useUserStore = defineStore("users", () => {
  
   const page = ref(1);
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

  const createUser = async (newUser: any, id?: string) => {
    const data = {
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      username: newUser.username,
      password: newUser.password,
      role: newUser.role,
      email: newUser.email,
      phone: newUser.phone,
    };
    if (id) {
      if (!newUser.password) {
        delete data["password"];
      }
    }
        await apiClient({
        method: id ? "PATCH" : "POST",
        url: id ? `/users/${id}` : `/users`,
        data: data,
      });
  };

  const deleteUser = async (id: string) => {
     return await apiClient.delete(`/users/${id}`);
  };

  return {
    fetchUsers,
    users,
    loading,
    createUser,
    deleteUser,
    pagination,
    summary
  };
});
