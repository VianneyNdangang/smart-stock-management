import { createRouter, createWebHistory } from "vue-router";
import routes from "./routes";
import { user_token } from "@/helpers/constant";
import {
  deleteToken,
  getDefaultRouteForRole,
  isSafeInternalRedirect,
  isTokenValid,
  normalizeRole,
} from "@/handler/securityHandler";
import { useLoadingStore } from "@/store/loadingStore";
import { useProfileStore } from "@/store/profilStore";

const router = createRouter({
  history: createWebHistory(),
  routes,
});

const clearSession = (authStore: ReturnType<typeof useProfileStore>) => {
  deleteToken();
  authStore.connectedUser = null;
};

router.beforeEach(async (to) => {
  const loadingStore = useLoadingStore();
  loadingStore.startLoading();

  const authStore = useProfileStore();
  const rawToken = localStorage.getItem(user_token);
  const hasValidToken = isTokenValid(rawToken);

  if (rawToken && !hasValidToken) {
    clearSession(authStore);
  }

  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);

  if (to.name === "login") {
    if (!hasValidToken) return true;

    if (!authStore.connectedUser) {
      try {
        await authStore.fetchProfile();
      } catch {
        clearSession(authStore);
        return true;
      }
    }

    if (authStore.connectedUser?.is_active === false) {
      clearSession(authStore);
      return true;
    }

    const redirectTarget = to.query.redirect;
    if (isSafeInternalRedirect(redirectTarget) && redirectTarget !== "/login") {
      return redirectTarget;
    }
    return { name: getDefaultRouteForRole(authStore.connectedUser?.role) };
  }

  if (requiresAuth && !hasValidToken) {
    clearSession(authStore);
    return {
      name: "login",
      query: to.fullPath && to.fullPath !== "/login" ? { redirect: to.fullPath } : undefined,
    };
  }

  if (requiresAuth) {
    if (!authStore.connectedUser) {
      try {
        await authStore.fetchProfile();
      } catch {
        clearSession(authStore);
        return {
          name: "login",
          query: { redirect: to.fullPath },
        };
      }
    }

    if (!authStore.connectedUser || authStore.connectedUser?.is_active === false) {
      clearSession(authStore);
      return { name: "login" };
    }
  }

  const allowedRoles = to.meta.roles as string[] | undefined;
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = normalizeRole(authStore.connectedUser?.role);
    const normalizedAllowed = allowedRoles.map(normalizeRole);

    if (!userRole || !normalizedAllowed.includes(userRole)) {
      return { name: "forbidden" };
    }
  }

  return true;
});

router.afterEach(() => {
  const loadingStore = useLoadingStore();
  loadingStore.stopLoading();
});

router.onError(() => {
  const loadingStore = useLoadingStore();
  loadingStore.stopLoading();
});

export default router;
