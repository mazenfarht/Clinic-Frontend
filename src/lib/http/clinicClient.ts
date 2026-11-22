import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

import { env } from "@/config/env";
import { API_ENDPOINTS } from "@/config/constants";
import { tokenStorage } from "@/lib/storage/tokenStorage";
import { ApiError } from "@/lib/http/apiError";

interface RefreshResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

interface FailedRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const clinicClient = axios.create({
  baseURL: env.API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

let refreshPromise: Promise<boolean> | null = null;

const excludedRefreshUrls = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REFRESH,
];

function isExcludedRefreshUrl(url?: string): boolean {
  if (!url) return false;

  return excludedRefreshUrls.some((endpoint) => url.includes(endpoint));
}

async function refreshClinicTokens(): Promise<boolean> {
  const refreshToken = tokenStorage.getRefreshToken();

  if (!refreshToken) {
    return false;
  }

  try {
    const response = await axios.post<RefreshResponse>(
      `${env.API_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
      { refreshToken },
      {
        timeout: 15000,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    const result = response.data;

    if (
      !result.success ||
      !result.data?.accessToken ||
      !result.data?.refreshToken
    ) {
      return false;
    }

    // Replace BOTH tokens because the old refresh token is revoked.
    tokenStorage.setTokens(result.data.accessToken, result.data.refreshToken);

    return true;
  } catch {
    return false;
  }
}

// Attach the current access token to every clinic request.
clinicClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// Handle expired access tokens.
clinicClient.interceptors.response.use(
  (response) => {
    // The backend response envelope must indicate success.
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

  async (error: AxiosError) => {
    const originalRequest = error.config as FailedRequestConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isExcludedRefreshUrl(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // Prevent multiple simultaneous refresh requests.
    if (!refreshPromise) {
      refreshPromise = refreshClinicTokens().finally(() => {
        refreshPromise = null;
      });
    }

    const refreshed = await refreshPromise;

    if (!refreshed) {
      tokenStorage.clearTokens();

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("clinic:unauthorized"));
      }

      return Promise.reject(error);
    }

    const newAccessToken = tokenStorage.getAccessToken();

    if (!newAccessToken) {
      tokenStorage.clearTokens();

      return Promise.reject(error);
    }

    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

    return clinicClient(originalRequest);
  }
);
