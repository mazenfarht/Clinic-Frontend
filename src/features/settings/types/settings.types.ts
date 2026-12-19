import type { BaseEntity, WorkingHours } from "@/types/common.types";
import type { WaitingScreenMode } from "@/types/enums";

export interface ClinicDetails extends BaseEntity {
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  isActive: boolean;
}

// GET /clinic-settings. Doctors only.
export interface ClinicSettings extends BaseEntity {
  clinicId: string;
  workingHours: WorkingHours;
  maxPatientsPerDay: number;
  appointmentDuration: number;
  gracePeriod: number;
  delayThreshold: number;
  waitingScreenMode: WaitingScreenMode;
  clinic: ClinicDetails;
}

// PATCH /clinic-settings. Clinic admins only. The body is flat, and at least
// one field is required. Contact fields accept null to clear them.
export interface UpdateClinicSettingsInput {
  name?: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  workingHours?: WorkingHours;
  maxPatientsPerDay?: number;
  appointmentDuration?: number;
  gracePeriod?: number;
  delayThreshold?: number;
  waitingScreenMode?: WaitingScreenMode;
}
