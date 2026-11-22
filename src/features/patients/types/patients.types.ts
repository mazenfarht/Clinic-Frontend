import type { AuditUser, BaseEntity } from "@/types/common.types";
import type { Gender } from "@/types/enums";

export interface Patient extends BaseEntity {
  clinicId: string;
  mrn: string;
  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender;
  address: string | null;
  notes: string | null;
  deletedAt: string | null;
  createdBy: AuditUser | null;
  updatedBy: AuditUser | null;
}

export interface PatientRelatedRecord {
  id: string;
  createdAt?: string;
  visitDate?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  status?: string;
}

export interface PatientDetails extends Patient {
  visits: PatientRelatedRecord[];
  appointments: PatientRelatedRecord[];
}

export interface CreatePatientInput {
  mrn?: string;
  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender;
  address?: string;
  notes?: string;
}

export interface UpdatePatientInput {
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: Gender;
  address?: string | null;
  notes?: string | null;
}

export interface PatientsQueryParams {
  search?: string;
  gender?: Gender;
  includeDeleted?: boolean;
  page?: number;
  limit?: number;
}
