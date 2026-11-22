"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  changePassword as changePasswordRequest,
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
} from "@/lib/api/auth.api";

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

  const refreshUser = useCallback(async () => {
    const currentUser = await getCurrentUser();
    setUser(currentUser);
  }, []);

  const handleLogout = useCallback(async (allDevices = false) => {
    const refreshToken = tokenStorage.getRefreshToken();

    try {
      if (refreshToken || allDevices) {
        await logoutRequest({
          ...(refreshToken ? { refreshToken } : {}),
          ...(allDevices ? { allDevices: true } : {}),
        });
      }
    } finally {
      tokenStorage.clearTokens();
      setUser(null);
    }
  }, []);

  const handleLogin = useCallback(async (credentials: LoginCredentials) => {
    const result = await loginRequest(credentials);
    setUser(result.user);
  }, []);

  const handleChangePassword = useCallback(
    async (payload: ChangePasswordPayload) => {
      await changePasswordRequest(payload);
      await refreshUser();
    },
    [refreshUser]
  );

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      const accessToken = tokenStorage.getAccessToken();
      const refreshToken = tokenStorage.getRefreshToken();

      if (!accessToken && !refreshToken) {
        if (mounted) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const currentUser = await getCurrentUser();

        if (mounted) {
          setUser(currentUser);
        }
      } catch {
        tokenStorage.clearTokens();

        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      tokenStorage.clearTokens();
      setUser(null);
      setIsLoading(false);
    };

    window.addEventListener("clinic:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("clinic:unauthorized", handleUnauthorized);
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login: handleLogin,
      logout: handleLogout,
      refreshUser,
      changePassword: handleChangePassword,
    }),
    [
      user,
      isLoading,
      handleLogin,
      handleLogout,
      refreshUser,
      handleChangePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
