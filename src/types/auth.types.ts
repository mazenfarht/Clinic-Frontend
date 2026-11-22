import type { Role } from "@/types/enums";

export interface ClinicUser {
  id: string;
  clinicId: string;
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
  isClinicAdmin: boolean;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  clinicId?: string;
}

export interface LoginResponse {
  user: ClinicUser;
  tokens: AuthTokens;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface LogoutPayload {
  refreshToken?: string;
  allDevices?: boolean;
}
