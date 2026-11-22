const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateFormat(date: string): boolean {
  if (!DATE_REGEX.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
}

export function getCairoToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

export function isPastDate(date: string): boolean {
  if (!isValidDateFormat(date)) {
    return false;
  }

  return date < getCairoToday();
}

export function isFutureDate(date: string): boolean {
  if (!isValidDateFormat(date)) {
    return false;
  }

  return date > getCairoToday();
}

export function isDateAfter1900(date: string): boolean {
  if (!isValidDateFormat(date)) {
    return false;
  }

  return date > "1900-01-01";
}

export function validateDate(date: string): string | null {
  if (!date) {
    return "Date is required";
  }

  if (!isValidDateFormat(date)) {
    return "Invalid date format. Use YYYY-MM-DD";
  }

  return null;
}
