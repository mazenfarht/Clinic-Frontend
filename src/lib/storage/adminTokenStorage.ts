import { STORAGE_KEYS } from "@/config/constants";

const ADMIN_TOKEN_KEY = STORAGE_KEYS.ADMIN_ACCESS_TOKEN;

export const adminTokenStorage = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;

    return localStorage.getItem(ADMIN_TOKEN_KEY);
  },

  setToken(token: string): void {
    if (typeof window === "undefined") return;

    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  },

  clearToken(): void {
    if (typeof window === "undefined") return;

    localStorage.removeItem(ADMIN_TOKEN_KEY);
  },

  hasToken(): boolean {
    return Boolean(this.getToken());
  },
};
