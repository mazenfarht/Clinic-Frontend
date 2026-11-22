const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(time: string): boolean {
  return TIME_REGEX.test(time);
}

export function validateTime(time: string): string | null {
  if (!time) {
    return "Time is required";
  }

  if (!isValidTime(time)) {
    return "Invalid time format. Use HH:MM (24-hour)";
  }

  return null;
}
