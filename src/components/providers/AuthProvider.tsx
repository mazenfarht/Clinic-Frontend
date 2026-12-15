"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";

import {
  changePassword as changePasswordRequest,
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
} from "@/lib/api/auth.api";

import { ApiError, toApiError } from "@/lib/http/apiError";
import { withTokenLock } from "@/lib/http/clinicClient";
import { STORAGE_KEYS } from "@/config/constants";
import { tokenStorage } from "@/lib/storage/tokenStorage";

import type {
  ChangePasswordPayload,
  ClinicUser,
  LoginCredentials,
} from "@/types/auth.types";

interface AuthContextValue {
  user: ClinicUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** Set when a stored session could not be checked because of a temporary failure. */
  sessionError: ApiError | null;
  retrySession: () => Promise<void>;
  discardSession: () => void;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: (allDevices?: boolean) => Promise<void>;
  refreshUser: () => Promise<void>;
  changePassword: (payload: ChangePasswordPayload) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<ClinicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<ApiError | null>(null);
  const queryClient = useQueryClient();

  // Cached data belongs to one user and must never outlive that session.
  const discardSession = useCallback(() => {
    tokenStorage.clearTokens();
    queryClient.clear();
    setUser(null);
    setSessionError(null);
    setIsLoading(false);
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    const currentUser = await getCurrentUser();
    setUser(currentUser);
  }, []);

  const handleLogout = useCallback(
    async (allDevices = false) => {
      let loggedOut = false;

      try {
        // Renews an expired access token first, so that the refresh token we
        // send below is the current one.
        await getCurrentUser().catch(() => undefined);

        await withTokenLock(async () => {
          const refreshToken = tokenStorage.getRefreshToken();

          if (refreshToken || allDevices) {
            await logoutRequest({
              ...(refreshToken ? { refreshToken } : {}),
              ...(allDevices ? { allDevices: true } : {}),
            });
          }
        });

        loggedOut = true;
      } finally {
        // If "all devices" fails, keep the session so the user can try again;
        // signing out locally would hide that other sessions are still active.
        if (loggedOut || !allDevices) {
          discardSession();
        }
      }
    },
    [discardSession]
  );

  const handleLogin = useCallback(
    async (credentials: LoginCredentials) => {
      const result = await loginRequest(credentials);
      queryClient.clear();
      setSessionError(null);
      setUser(result.user);
    },
    [queryClient]
  );

  const handleChangePassword = useCallback(
    async (payload: ChangePasswordPayload) => {
      // A 401 from change-password is not retried, so renew the access token
      // beforehand if it has expired.
      await getCurrentUser();
      await withTokenLock(() => changePasswordRequest(payload));

      // The password is already changed; a failed profile reload is not an error.
      await refreshUser().catch(() => undefined);
    },
    [refreshUser]
  );

  const loadSession = useCallback(async () => {
    try {
      const hasTokens = Boolean(
        tokenStorage.getAccessToken() || tokenStorage.getRefreshToken()
      );

      setUser(hasTokens ? await getCurrentUser() : null);
      setSessionError(null);
    } catch (error) {
      const apiError = toApiError(error);

      if (apiError.status === 401 || apiError.status === 403) {
        discardSession();
      } else {
        // Temporary failure: keep the tokens and let the user retry.
        setSessionError(apiError);
      }
    } finally {
      setIsLoading(false);
    }
  }, [discardSession]);

  const retrySession = useCallback(async () => {
    setIsLoading(true);
    setSessionError(null);
    await loadSession();
  }, [loadSession]);

  useEffect(() => {
    // State is only set once the stored session has been checked.
    void Promise.resolve().then(loadSession);
  }, [loadSession]);

  useEffect(() => {
    // Another tab logged out or its session expired.
    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === STORAGE_KEYS.CLINIC_REFRESH_TOKEN &&
        event.newValue === null
      ) {
        discardSession();
      }
    };

    window.addEventListener("clinic:unauthorized", discardSession);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("clinic:unauthorized", discardSession);
      window.removeEventListener("storage", handleStorage);
    };
  }, [discardSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      sessionError,
      retrySession,
      discardSession,
      login: handleLogin,
      logout: handleLogout,
      refreshUser,
      changePassword: handleChangePassword,
    }),
    [
      user,
      isLoading,
      sessionError,
      retrySession,
      discardSession,
      handleLogin,
      handleLogout,
      refreshUser,
      handleChangePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
