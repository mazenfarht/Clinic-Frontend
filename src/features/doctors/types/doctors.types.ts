import type { BaseEntity, WorkingHours } from "@/types/common.types";

export interface Doctor extends BaseEntity {
  clinicId: string;
  fullName: string;
  specialty: string | null;
  bio: string | null;
  appointmentDuration: number | null;
  workingHours: WorkingHours | null;
  isBookable: boolean;
}

export interface UpdateDoctorInput {
  specialty?: string;
  bio?: string | null;
  appointmentDuration?: number | null;
  workingHours?: WorkingHours | null;
  isBookable?: boolean;
}

export type DoctorsListResponse = Doctor[];
