export enum Role {
  DOCTOR = "DOCTOR",
  RECEPTIONIST = "RECEPTIONIST",
}

export enum Gender {
  MALE = "MALE",
  FEMALE = "FEMALE",
  OTHER = "OTHER",
}

export enum AppointmentStatus {
  SCHEDULED = "SCHEDULED",
  CONFIRMED = "CONFIRMED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  NO_SHOW = "NO_SHOW",
}

export enum QueueStatus {
  WAITING = "WAITING",
  IN_PROGRESS = "IN_PROGRESS",
  SERVED = "SERVED",
  CANCELLED = "CANCELLED",
}

export enum WaitingScreenMode {
  NUMBERS = "NUMBERS",
  NAMES = "NAMES",
}

export enum SortOrder {
  ASC = "asc",
  DESC = "desc",
}
