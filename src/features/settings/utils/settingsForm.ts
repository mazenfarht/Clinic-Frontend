import { CLINIC_SETTINGS_RULES } from "@/config/constants";
import {
  isSameWorkingHours,
  normalizeWorkingHours,
} from "@/lib/utils/workingHours";
import { validateOptionalEmail } from "@/validators/email";
import { validatePhone } from "@/validators/phone";
import { validateWorkingHours } from "@/validators/workingHours";
import type { WorkingHours } from "@/types/common.types";
import type { WaitingScreenMode } from "@/types/enums";
import type {
  ClinicSettings,
  UpdateClinicSettingsInput,
} from "../types/settings.types";

// Numbers stay as text while typing and are checked on submit.
export interface ClinicSettingsFormState {
  name: string;
  phone: string;
  email: string;
  address: string;
  maxPatientsPerDay: string;
  appointmentDuration: string;
  gracePeriod: string;
  delayThreshold: string;
  waitingScreenMode: WaitingScreenMode;
  workingHours: WorkingHours;
}

export function toFormState(settings: ClinicSettings): ClinicSettingsFormState {
  return {
    name: settings.clinic.name,
    phone: settings.clinic.phone ?? "",
    email: settings.clinic.email ?? "",
    address: settings.clinic.address ?? "",
    maxPatientsPerDay: String(settings.maxPatientsPerDay),
    appointmentDuration: String(settings.appointmentDuration),
    gracePeriod: String(settings.gracePeriod),
    delayThreshold: String(settings.delayThreshold),
    waitingScreenMode: settings.waitingScreenMode,
    workingHours: normalizeWorkingHours(settings.workingHours),
  };
}

function validateWholeNumber(
  value: string,
  label: string,
  range: { MIN: number; MAX: number }
): string | null {
  const text = value.trim();

  if (!text) return `${label} is required`;

  if (!/^\d+$/.test(text)) return `${label} must be a whole number`;

  const number = Number(text);

  if (number < range.MIN || number > range.MAX) {
    return `${label} must be between ${range.MIN} and ${range.MAX}`;
  }

  return null;
}

export function validateClinicSettingsForm(
  state: ClinicSettingsFormState
): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = state.name.trim();

  if (!name) {
    errors.name = "Clinic name is required";
  } else if (
    name.length < CLINIC_SETTINGS_RULES.NAME.MIN ||
    name.length > CLINIC_SETTINGS_RULES.NAME.MAX
  ) {
    errors.name = `Clinic name must be between ${CLINIC_SETTINGS_RULES.NAME.MIN} and ${CLINIC_SETTINGS_RULES.NAME.MAX} characters`;
  }

  // Phone, email and address are optional; an empty value clears them.
  if (state.phone.trim()) {
    const phoneError = validatePhone(state.phone);
    if (phoneError) errors.phone = phoneError;
  }

  const emailError = validateOptionalEmail(state.email);
  if (emailError) errors.email = emailError;

  if (state.address.trim().length > CLINIC_SETTINGS_RULES.ADDRESS_MAX_LENGTH) {
    errors.address = `Address must not exceed ${CLINIC_SETTINGS_RULES.ADDRESS_MAX_LENGTH} characters`;
  }

  const numberFields = [
    ["maxPatientsPerDay", "Max patients per day", CLINIC_SETTINGS_RULES.MAX_PATIENTS_PER_DAY],
    ["appointmentDuration", "Appointment duration", CLINIC_SETTINGS_RULES.APPOINTMENT_DURATION],
    ["gracePeriod", "Grace period", CLINIC_SETTINGS_RULES.GRACE_PERIOD],
    ["delayThreshold", "Delay threshold", CLINIC_SETTINGS_RULES.DELAY_THRESHOLD],
  ] as const;

  for (const [field, label, range] of numberFields) {
    const error = validateWholeNumber(state[field], label, range);
    if (error) errors[field] = error;
  }

  return { ...errors, ...validateWorkingHours(state.workingHours) };
}

/**
 * Builds the PATCH body from what actually changed, so that two admins editing
 * different fields do not overwrite each other. Returns an empty object when
 * nothing changed; the API rejects an empty body, so callers must not send it.
 * Call only after validateClinicSettingsForm has passed.
 */
export function buildSettingsPayload(
  state: ClinicSettingsFormState,
  settings: ClinicSettings
): UpdateClinicSettingsInput {
  const payload: UpdateClinicSettingsInput = {};

  const name = state.name.trim();
  const phone = state.phone.trim() || null;
  const email = state.email.trim() || null;
  const address = state.address.trim() || null;

  if (name !== settings.clinic.name) payload.name = name;
  if (phone !== settings.clinic.phone) payload.phone = phone;
  if (email !== settings.clinic.email) payload.email = email;
  if (address !== settings.clinic.address) payload.address = address;

  const numbers = {
    maxPatientsPerDay: Number(state.maxPatientsPerDay),
    appointmentDuration: Number(state.appointmentDuration),
    gracePeriod: Number(state.gracePeriod),
    delayThreshold: Number(state.delayThreshold),
  };

  if (numbers.maxPatientsPerDay !== settings.maxPatientsPerDay) {
    payload.maxPatientsPerDay = numbers.maxPatientsPerDay;
  }
  if (numbers.appointmentDuration !== settings.appointmentDuration) {
    payload.appointmentDuration = numbers.appointmentDuration;
  }
  if (numbers.gracePeriod !== settings.gracePeriod) {
    payload.gracePeriod = numbers.gracePeriod;
  }
  if (numbers.delayThreshold !== settings.delayThreshold) {
    payload.delayThreshold = numbers.delayThreshold;
  }

  if (state.waitingScreenMode !== settings.waitingScreenMode) {
    payload.waitingScreenMode = state.waitingScreenMode;
  }

  if (
    !isSameWorkingHours(
      state.workingHours,
      normalizeWorkingHours(settings.workingHours)
    )
  ) {
    payload.workingHours = state.workingHours;
  }

  return payload;
}
