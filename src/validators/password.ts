import { PASSWORD_RULES } from "@/config/constants";

export function isValidPassword(password: string): boolean {
  return (
    password.length >= PASSWORD_RULES.MIN_LENGTH &&
    password.length <= PASSWORD_RULES.MAX_LENGTH &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return "Password is required";
  }

  if (password.length < PASSWORD_RULES.MIN_LENGTH) {
    return "Password must be at least 8 characters";
  }

  if (password.length > PASSWORD_RULES.MAX_LENGTH) {
    return "Password must not exceed 72 characters";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain an uppercase letter";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain a lowercase letter";
  }

  if (!/\d/.test(password)) {
    return "Password must contain a number";
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain a special character";
  }

  return null;
}

export function passwordsMatch(
  password: string,
  confirmPassword: string
): boolean {
  return password === confirmPassword;
}
