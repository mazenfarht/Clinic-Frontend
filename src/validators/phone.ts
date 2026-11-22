import { PHONE_RULES } from "@/config/constants";

export function isValidPhone(phone: string): boolean {
  const value = phone.trim();

  return (
    value.length >= PHONE_RULES.MIN_LENGTH &&
    value.length <= PHONE_RULES.MAX_LENGTH &&
    PHONE_RULES.PATTERN.test(value)
  );
}

export function validatePhone(phone: string): string | null {
  if (!phone.trim()) {
    return "Phone number is required";
  }

  if (phone.trim().length < PHONE_RULES.MIN_LENGTH) {
    return "Phone number must be at least 7 characters";
  }

  if (phone.trim().length > PHONE_RULES.MAX_LENGTH) {
    return "Phone number must not exceed 20 characters";
  }

  if (!PHONE_RULES.PATTERN.test(phone.trim())) {
    return "Invalid phone number format";
  }

  return null;
}
