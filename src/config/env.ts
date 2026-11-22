const DEFAULT_API_URL = "http://localhost:5000/api/v1";

function getEnvValue(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;

  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
}

export const env = {
  API_URL: getEnvValue("NEXT_PUBLIC_API_URL", DEFAULT_API_URL).replace(
    /\/+$/,
    ""
  ),

  APP_NAME: getEnvValue("NEXT_PUBLIC_APP_NAME", "Clinic Management System"),

  NODE_ENV: process.env.NODE_ENV ?? "development",

  IS_PRODUCTION: process.env.NODE_ENV === "production",

  IS_DEVELOPMENT: process.env.NODE_ENV === "development",
} as const;
