const DEFAULT_API_URL = "http://localhost:5000/api/v1";

// NEXT_PUBLIC_* variables are inlined at build time only when referenced by
// their literal name, so they must not be read through a dynamic key.
export const env = {
  API_URL: (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(
    /\/+$/,
    ""
  ),

  APP_NAME:
    process.env.NEXT_PUBLIC_APP_NAME || "Clinic Management System",

  NODE_ENV: process.env.NODE_ENV ?? "development",

  IS_PRODUCTION: process.env.NODE_ENV === "production",

  IS_DEVELOPMENT: process.env.NODE_ENV === "development",
} as const;
