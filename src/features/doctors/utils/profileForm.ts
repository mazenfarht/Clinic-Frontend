import { DOCTOR_PROFILE_RULES } from "@/config/constants";
import {
  isSameWorkingHours,
  normalizeWorkingHours,
} from "@/lib/utils/workingHours";
import { validateWorkingHours } from "@/validators/workingHours";
import type { WorkingHours } from "@/types/common.types";
import type { Doctor, UpdateDoctorInput } from "../types/doctors.types";

// A doctor's duration and hours override the clinic's. null means "use the
// clinic's", so the form models each override as a switch plus a value.
export interface DoctorProfileFormState {
  specialty: string;
  bio: string;
  useClinicDuration: boolean;
  appointmentDuration: string;
  useClinicHours: boolean;
  workingHours: WorkingHours;
  isBookable: boolean;
}

export function toProfileFormState(doctor: Doctor): DoctorProfileFormState {
  return {
    specialty: doctor.specialty,
    bio: doctor.bio ?? "",
    useClinicDuration: doctor.appointmentDuration === null,
    appointmentDuration:
      doctor.appointmentDuration === null
        ? ""
        : String(doctor.appointmentDuration),
    useClinicHours: doctor.workingHours === null,
    workingHours: normalizeWorkingHours(doctor.workingHours),
    isBookable: doctor.isBookable,
  };
}

export function validateProfileForm(
  state: DoctorProfileFormState
): Record<string, string> {
  const errors: Record<string, string> = {};
  const { SPECIALTY, BIO_MAX_LENGTH, APPOINTMENT_DURATION } =
    DOCTOR_PROFILE_RULES;

  const specialty = state.specialty.trim();

  if (!specialty) {
    errors.specialty = "Specialty is required";
  } else if (specialty.length < SPECIALTY.MIN || specialty.length > SPECIALTY.MAX) {
    errors.specialty = `Specialty must be between ${SPECIALTY.MIN} and ${SPECIALTY.MAX} characters`;
  }

  if (state.bio.trim().length > BIO_MAX_LENGTH) {
    errors.bio = `Bio must not exceed ${BIO_MAX_LENGTH} characters`;
  }

  if (!state.useClinicDuration) {
    const text = state.appointmentDuration.trim();
    const label = "Appointment duration";

    if (!text) {
      errors.appointmentDuration = `${label} is required`;
    } else if (!/^\d+$/.test(text)) {
      errors.appointmentDuration = `${label} must be a whole number`;
    } else if (
      Number(text) < APPOINTMENT_DURATION.MIN ||
      Number(text) > APPOINTMENT_DURATION.MAX
    ) {
      errors.appointmentDuration = `${label} must be between ${APPOINTMENT_DURATION.MIN} and ${APPOINTMENT_DURATION.MAX} minutes`;
    }
  }

  if (!state.useClinicHours) {
    Object.assign(errors, validateWorkingHours(state.workingHours));
  }

  return errors;
}

/**
 * Builds the PATCH body from what changed. Returns an empty object when
 * nothing changed; the API rejects an empty body, so callers must not send it.
 * Call only after validateProfileForm has passed.
 */
export function buildProfilePayload(
  state: DoctorProfileFormState,
  doctor: Doctor
): UpdateDoctorInput {
  const payload: UpdateDoctorInput = {};

  const specialty = state.specialty.trim();
  const bio = state.bio.trim() || null;
  const appointmentDuration = state.useClinicDuration
    ? null
    : Number(state.appointmentDuration);

  if (specialty !== doctor.specialty) payload.specialty = specialty;
  if (bio !== doctor.bio) payload.bio = bio;

  if (appointmentDuration !== doctor.appointmentDuration) {
    payload.appointmentDuration = appointmentDuration;
  }

  if (state.isBookable !== doctor.isBookable) {
    payload.isBookable = state.isBookable;
  }

  const previousHours =
    doctor.workingHours === null
      ? null
      : normalizeWorkingHours(doctor.workingHours);
  const nextHours = state.useClinicHours ? null : state.workingHours;

  const hoursChanged =
    previousHours === null || nextHours === null
      ? previousHours !== nextHours
      : !isSameWorkingHours(previousHours, nextHours);

  if (hoursChanged) payload.workingHours = nextHours;

  return payload;
}
