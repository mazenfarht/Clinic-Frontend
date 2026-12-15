import axios from "axios";

import { env } from "@/config/env";
import { adminTokenStorage } from "@/lib/storage/adminTokenStorage";
import { ApiError, toApiError } from "@/lib/http/apiError";

export const adminClient = axios.create({
  baseURL: env.API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

adminClient.interceptors.request.use((config) => {
  const token = adminTokenStorage.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

adminClient.interceptors.response.use(
  (response) => {
    if (
      response.data &&
      typeof response.data === "object" &&
      response.data.success === false
    ) {
      throw new ApiError({
        message: response.data.message || "Request failed.",
        status: response.status,
        errors: response.data.errors ?? [],
      });
    }

    return response;
  },

  (error) => {
    if (error.response?.status === 401) {
      adminTokenStorage.clearToken();

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("admin:unauthorized"));
      }
    }

    return Promise.reject(toApiError(error));
  }
);
