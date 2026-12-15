import type { AppointmentStatus } from "@/types/enums";
import type { PaginationMeta } from "@/types/api.types";

export interface AppointmentPatient {
  id: string;
  fullName: string;
  phone: string;
  mrn: string;
}

export interface AppointmentDoctor {
  id: string;
  specialty: string;
  user: {
    fullName: string;
  };
}

export interface AppointmentAuditUser {
  id: string;
  fullName: string;
}

export interface AppointmentVisit {
  id: string;
  visitDate: string;
  chiefComplaint?: string | null;
  diagnosis?: string | null;
  treatment?: string | null;
  prescription?: string | null;
  notes?: string | null;
  createdAt: string;
}
export interface Appointment {
  id: string;
  clinicId: string;
  patientId: string;
  doctorId: string | null;
  visitId: string | null;

  appointmentDate: string;
  appointmentTime: string;

  status: AppointmentStatus;
  notes: string | null;

  createdAt: string;
  updatedAt: string;

  patient: AppointmentPatient;
  doctor: AppointmentDoctor | null;

  createdBy: AppointmentAuditUser | null;
  updatedBy: AppointmentAuditUser | null;
}

export interface AppointmentDetails extends Appointment {
  visit: AppointmentVisit | null;
}

export interface CreateAppointmentInput {
  patientId: string;
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  notes?: string;
}

export interface UpdateAppointmentInput {
  doctorId?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  notes?: string | null;
}

export interface AppointmentsQueryParams {
  search?: string;
  status?: AppointmentStatus;
  patientId?: string;
  doctorId?: string;
  date?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}

export interface AppointmentsListResponse {
  success: true;
  message: string;
  data: Appointment[];
  meta: PaginationMeta;
}

export type AppointmentAction = "confirm" | "cancel" | "complete" | "no-show";
