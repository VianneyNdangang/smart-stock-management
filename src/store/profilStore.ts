import { defineStore } from "pinia";
import { apiClient } from "@/store/api.ts";
import { ref } from "vue";
import {
  deleteToken,
  getDefaultRouteForRole,
  isSafeInternalRedirect,
  SaveToken,
} from "@/handler/securityHandler";
import { useRouter } from "vue-router";
import { useToast } from "@nuxt/ui/composables";
// import type { AxiosResponse } from "axios";
// import { connectSocket } from "@/helpers/socket";

export const useProfileStore = defineStore("profile", () => {
  const connectedUser = ref<any>(null);
  const router = useRouter();
  const toast = useToast();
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
      if (!connectedUser.value) {
        await fetchProfile();
      }

      const redirect = router.currentRoute.value.query.redirect;
      if (isSafeInternalRedirect(redirect) && redirect !== "/login") {
        await router.push(redirect);
      } else {
        await router.push({
          name: getDefaultRouteForRole(connectedUser.value?.role),
        });
      }
      // connectSocket()
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        "Une erreur s'est produite lors de la connexion";

      toast.add({
        title: "Connexion Echouée",
        description: message,
        color: "error",
        icon: "i-tabler-alert-circle",
      });
    } finally {
      loading.value = false;
    }
  };

  const logoutUser = () => {
    deleteToken();
    connectedUser.value = null;
    router.push("/login");
  };

  return {
    logoutUser,
    connectedUser,
    loginUser,
    fetchProfile,
    loading,
  };
}, {
  persist: {
    pick: ["connectedUser"],
  },
});
