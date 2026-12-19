import { CLINIC_SETTINGS_RULES } from "@/config/constants";

// The same pattern the API uses (zod's email check), so that an address the
// form accepts is not rejected by the server. The server stays the authority.
const EMAIL_PATTERN =
  /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export function validateOptionalEmail(email: string): string | null {
  const value = email.trim();

  if (!value) return null;

  if (value.length > CLINIC_SETTINGS_RULES.EMAIL_MAX_LENGTH) {
    return `Email must not exceed ${CLINIC_SETTINGS_RULES.EMAIL_MAX_LENGTH} characters`;
  }

  if (!EMAIL_PATTERN.test(value)) {
    return "Invalid email address";
  }

  return null;
}
