import type { Role } from "./enums";

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClinicUser extends BaseEntity {
  clinicId: string;
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
  isClinicAdmin: boolean;
  lastLogin: string | null;
}

export interface ClinicDoctor {
  id: string;
  fullName: string;
  specialty: string;
}

export interface AuditUser {
  id: string;
  fullName: string;
}

export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

export interface DateRange {
  fromDate: string;
  toDate: string;
}

export interface WorkingDay {
  open: string;
  close: string;
  isOpen: boolean;
}

export interface WorkingHours {
  monday: WorkingDay;
  tuesday: WorkingDay;
  wednesday: WorkingDay;
  thursday: WorkingDay;
  friday: WorkingDay;
  saturday: WorkingDay;
  sunday: WorkingDay;
}
