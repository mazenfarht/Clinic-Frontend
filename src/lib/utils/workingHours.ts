import { isValidTimeString } from "@/lib/utils/time";
import type { WorkingDay, WorkingHours } from "@/types/common.types";

export const WEEK_DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];

export const WEEK_DAY_LABELS: Record<WeekDay, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

// The schedule a new clinic starts with.
export function createDefaultWorkingHours(): WorkingHours {
  const weekday: WorkingDay = { open: "09:00", close: "17:00", isOpen: true };
  const weekend: WorkingDay = { open: "09:00", close: "14:00", isOpen: false };

  return {
    monday: { ...weekday },
    tuesday: { ...weekday },
    wednesday: { ...weekday },
    thursday: { ...weekday },
    friday: { ...weekday },
    saturday: { ...weekend },
    sunday: { ...weekend },
  };
}

/**
 * Returns a complete schedule in a fixed day order. The API requires all seven
 * days, so anything missing or malformed in `value` falls back to the default
 * for that day.
 */
export function normalizeWorkingHours(value: unknown): WorkingHours {
  const defaults = createDefaultWorkingHours();
  const source =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};

  const result = {} as WorkingHours;

  for (const day of WEEK_DAYS) {
    const entry = source[day];
    const fallback = defaults[day];

    if (!entry || typeof entry !== "object") {
      result[day] = fallback;
      continue;
    }

    const { open, close, isOpen } = entry as Record<string, unknown>;

    result[day] = {
      open:
        typeof open === "string" && isValidTimeString(open)
          ? open
          : fallback.open,
      close:
        typeof close === "string" && isValidTimeString(close)
          ? close
          : fallback.close,
      isOpen: typeof isOpen === "boolean" ? isOpen : fallback.isOpen,
    };
  }

  return result;
}

// Compares field by field, because the server does not keep the key order.
export function isSameWorkingHours(a: WorkingHours, b: WorkingHours): boolean {
  return WEEK_DAYS.every(
    (day) =>
      a[day].open === b[day].open &&
      a[day].close === b[day].close &&
      a[day].isOpen === b[day].isOpen
  );
}
