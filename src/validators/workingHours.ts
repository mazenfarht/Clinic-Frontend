import { WEEK_DAYS } from "@/lib/utils/workingHours";
import { validateTime } from "@/validators/time";
import type { WorkingHours } from "@/types/common.types";

/**
 * Returns errors keyed like the API's field paths, for example
 * "workingHours.monday.close", so client and server errors share one shape.
 *
 * The API only checks the HH:MM format. It generates slots while the time is
 * before closing, so an open day that closes at or before it opens would have
 * no slots. That is why this also requires closing to be after opening.
 */
export function validateWorkingHours(
  hours: WorkingHours,
  prefix = "workingHours"
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const day of WEEK_DAYS) {
    const { open, close, isOpen } = hours[day];

    const openError = validateTime(open);
    const closeError = validateTime(close);

    if (openError) errors[`${prefix}.${day}.open`] = openError;
    if (closeError) errors[`${prefix}.${day}.close`] = closeError;

    if (isOpen && !openError && !closeError && close <= open) {
      errors[`${prefix}.${day}.close`] =
        "Closing time must be after opening time";
    }
  }

  return errors;
}
