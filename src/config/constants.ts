export const API_ENDPOINTS = {
  HEALTH: "/health",

  APPOINTMENTS: {
    LIST: "/appointments",
    DETAIL: (id: string) => `/appointments/${id}`,

    CONFIRM: (id: string) => `/appointments/${id}/confirm`,
    CANCEL: (id: string) => `/appointments/${id}/cancel`,
    COMPLETE: (id: string) => `/appointments/${id}/complete`,
    NO_SHOW: (id: string) => `/appointments/${id}/no-show`,
  },

  CLINIC_SETTINGS: "/clinic-settings",

  AUTH: {
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
    CHANGE_PASSWORD: "/auth/change-password",
  },

  DOCTORS: {
    LIST: "/doctors",
    DETAIL: (id: string) => `/doctors/${id}`,
  },

  PATIENTS: {
    LIST: "/patients",
    DETAIL: (id: string) => `/patients/${id}`,
    RESTORE: (id: string) => `/patients/${id}/restore`,
  },

  ADMIN: {
    AUTH: {
      LOGIN: "/admin/auth/login",
      ME: "/admin/auth/me",
      LOGOUT: "/admin/auth/logout",
      CHANGE_PASSWORD: "/admin/auth/change-password",
    },
  },
} as const;

export const STORAGE_KEYS = {
  CLINIC_ACCESS_TOKEN: "clinic_access_token",
  CLINIC_REFRESH_TOKEN: "clinic_refresh_token",
  ADMIN_ACCESS_TOKEN: "admin_access_token",
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  QUEUE_DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const DATE_FORMAT = "YYYY-MM-DD";
export const TIME_FORMAT = "HH:mm";

export const PHONE_RULES = {
  MIN_LENGTH: 7,
  MAX_LENGTH: 20,
  PATTERN: /^\+?[0-9\s\-().]+$/,
} as const;

export const PASSWORD_RULES = {
  MIN_LENGTH: 8,
  MAX_LENGTH: 72,
  REQUIRE_UPPERCASE: true,
  REQUIRE_LOWERCASE: true,
  REQUIRE_NUMBER: true,
  REQUIRE_SPECIAL: true,
} as const;

// Limits enforced by PATCH /clinic-settings.
export const CLINIC_SETTINGS_RULES = {
  NAME: { MIN: 2, MAX: 100 },
  EMAIL_MAX_LENGTH: 100,
  ADDRESS_MAX_LENGTH: 255,
  MAX_PATIENTS_PER_DAY: { MIN: 1, MAX: 1000 },
  APPOINTMENT_DURATION: { MIN: 5, MAX: 480 },
  GRACE_PERIOD: { MIN: 1, MAX: 120 },
  DELAY_THRESHOLD: { MIN: 1, MAX: 240 },
} as const;

// Limits enforced by PATCH /doctors/:id.
export const DOCTOR_PROFILE_RULES = {
  SPECIALTY: { MIN: 2, MAX: 100 },
  BIO_MAX_LENGTH: 1000,
  APPOINTMENT_DURATION: { MIN: 5, MAX: 240 },
} as const;

export const TOKEN_CONFIG = {
  REFRESH_ENDPOINT: "/auth/refresh",
} as const;
