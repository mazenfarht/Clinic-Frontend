import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

import { env } from "@/config/env";
import { API_ENDPOINTS } from "@/config/constants";
import { tokenStorage } from "@/lib/storage/tokenStorage";
import { ApiError, toApiError } from "@/lib/http/apiError";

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

const TOKEN_LOCK_NAME = "clinic-token-lock";

let refreshPromise: Promise<boolean> | null = null;

// A 401 from these endpoints must not trigger an automatic refresh and retry:
// login and change-password use it for wrong credentials, and a retried logout
// would still carry the refresh token that was just rotated.
const excludedRefreshUrls = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.LOGOUT,
  API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
];

function isExcludedRefreshUrl(url?: string): boolean {
  if (!url) return false;

  return excludedRefreshUrls.some((endpoint) => url.includes(endpoint));
}

/**
 * Runs a task that reads or replaces the refresh token while no other tab does.
 * Web Locks exist only in secure contexts (HTTPS or localhost); elsewhere the
 * task runs directly.
 */
export async function withTokenLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator === "undefined" || !navigator.locks) {
    return task();
  }

  return await navigator.locks.request(TOKEN_LOCK_NAME, task);
}

/**
 * Returns true when a usable access token is stored, false when the session is
 * no longer valid. Throws an ApiError for temporary failures (network, 429,
 * 5xx), which must not end the session.
 */
async function refreshClinicTokens(
  failedAuthorization: string
): Promise<boolean> {
  return withTokenLock(async () => {
    const accessToken = tokenStorage.getAccessToken();
    const refreshToken = tokenStorage.getRefreshToken();

    if (!refreshToken) {
      return false;
    }

    // Another tab or request already replaced the token that failed.
    if (accessToken && failedAuthorization !== `Bearer ${accessToken}`) {
      return true;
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
        throw new ApiError({
          message: result.message || "Unable to refresh your session.",
          status: response.status,
        });
      }

      // The session may have been cleared or replaced while we were waiting.
      if (tokenStorage.getRefreshToken() !== refreshToken) {
        return Boolean(tokenStorage.getAccessToken());
      }

      // Replace BOTH tokens because the old refresh token is revoked.
      tokenStorage.setTokens(
        result.data.accessToken,
        result.data.refreshToken
      );

      return true;
    } catch (error) {
      const apiError = toApiError(error);

      if (apiError.status !== 401 && apiError.status !== 403) {
        throw apiError;
      }

      // Without Web Locks another tab may have rotated the token first.
      const storedRefreshToken = tokenStorage.getRefreshToken();

      return Boolean(
        storedRefreshToken && storedRefreshToken !== refreshToken
      );
    }
  });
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
      return Promise.reject(toApiError(error));
    }

    originalRequest._retry = true;

    // Prevent multiple simultaneous refresh requests in this tab.
    if (!refreshPromise) {
      refreshPromise = refreshClinicTokens(
        String(originalRequest.headers.Authorization ?? "")
      ).finally(() => {
        refreshPromise = null;
      });
    }

    // A temporary refresh failure rejects here and keeps the tokens.
    const refreshed = await refreshPromise;
    const newAccessToken = tokenStorage.getAccessToken();

    if (!refreshed || !newAccessToken) {
      tokenStorage.clearTokens();

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("clinic:unauthorized"));
      }

      return Promise.reject(toApiError(error));
    }

    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

    return clinicClient(originalRequest);
  }
);
