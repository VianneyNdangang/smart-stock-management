import { user_token } from "@/helpers/constant";
import { z } from "zod";

export const SaveToken = (token: string) => {
  localStorage.setItem(user_token, token);
};

export const deleteToken = () => {
  localStorage.removeItem(user_token);
};

export const normalizeRole = (role: unknown): string =>
  String(role ?? "").toLowerCase().replace(/\s+/g, "");

export const isTokenValid = (token: string | null): boolean => {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return true; // non-JWT opaque token fallback
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    if (typeof payload?.exp === "number") {
      return payload.exp * 1000 > Date.now();
    }
    return true;
  } catch {
    return false;
  }
};

export const isSafeInternalRedirect = (path: unknown): path is string =>
  typeof path === "string" &&
  path.startsWith("/") &&
  !path.startsWith("//") &&
  !path.startsWith("/\\");

export const getDefaultRouteForRole = (role: unknown): string => {
  const normalized = normalizeRole(role);
  if (normalized === "footworker") return "products";
  return "dashboard";
};

export const loginSchema = z.object({
  email: z
    .string()
    .email("Adresse email invalide")
    .min(1, "The Email is required"),

  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});
