import { defineStore } from "pinia";
import { apiClient } from "@/store/api.ts";
import { ref } from "vue";
import { deleteToken, SaveToken } from "@/handler/securityHandler";
import { useRouter } from "vue-router";
import { useToastStore } from "./toastStore";
// import type { AxiosResponse } from "axios";
// import { connectSocket } from "@/helpers/socket";

export const useProfileStore = defineStore("profile", () => {
  const connectedUser = ref<any>(null);
  const router = useRouter();
  const toast = useToastStore();
  const loading = ref(false);

  const fetchProfile = async () => {
    try {
      const items = await apiClient({
        method: "GET",
        url: `/users/me/`,
      }).then((response) => response.data);
      connectedUser.value = items;
    } finally {
    }
  };

  const loginUser = async (credentials: any) => {
    loading.value = true;
    try {
      const response = await apiClient.post("/auth/", credentials);
      const accessToken = response?.data?.access_token;
      const refreshToken = response?.data?.refresh_token;

      if (accessToken) {
        SaveToken(accessToken);
      } else if (refreshToken) {
        SaveToken(refreshToken);
      }

      connectedUser.value = response?.data?.user ?? null;
      await router.push("/");
      // connectSocket()
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        "Une erreur s'est produite lors de la connexion";

      toast.show("Connexion Echouée", "danger", message);
    } finally {
      loading.value = false;
    }
  };

  const logoutUser = () => {
    deleteToken();
    router.push("/login");
  };

  return {
    logoutUser,
    connectedUser,
    loginUser,
    fetchProfile,
    loading,
  };
});
