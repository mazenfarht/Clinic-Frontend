import { clinicClient } from "@/lib/http/clinicClient";

import type {
  AuthTokens,
  ChangePasswordPayload,
  ClinicUser,
  LoginCredentials,
  LoginResponse,
  LogoutPayload,
} from "@/types/auth.types";

import { tokenStorage } from "@/lib/storage/tokenStorage";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function login(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const response = await clinicClient.post<ApiResponse<LoginResponse>>(
    "/auth/login",
    credentials
  );

  const result = response.data.data;

  // Save both tokens immediately after successful login.
  tokenStorage.setTokens(result.tokens.accessToken, result.tokens.refreshToken);

  return result;
}

export async function getCurrentUser(): Promise<ClinicUser> {
  const response = await clinicClient.get<ApiResponse<ClinicUser>>("/auth/me");

  return response.data.data;
}

export async function logout(payload: LogoutPayload): Promise<void> {
  await clinicClient.post<ApiResponse<null>>("/auth/logout", payload);
}

export async function changePassword(
  payload: ChangePasswordPayload
): Promise<AuthTokens> {
  const response = await clinicClient.patch<
    ApiResponse<{ tokens: AuthTokens }>
  >("/auth/change-password", payload);

  const tokens = response.data.data.tokens;

  // Password change issues a fresh token pair.
  tokenStorage.setTokens(tokens.accessToken, tokens.refreshToken);

  return tokens;
}
