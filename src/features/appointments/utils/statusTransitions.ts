import { AppointmentStatus } from "@/types/enums";

import type { AppointmentAction } from "../types/appointments.types";

export const APPOINTMENT_TRANSITIONS: Record<
  AppointmentStatus,
  AppointmentAction[]
> = {
  [AppointmentStatus.SCHEDULED]: ["confirm", "cancel", "no-show"],

  [AppointmentStatus.CONFIRMED]: ["cancel", "complete", "no-show"],

  [AppointmentStatus.COMPLETED]: [],

  [AppointmentStatus.CANCELLED]: [],

  [AppointmentStatus.NO_SHOW]: [],
};

export function getAvailableAppointmentActions(
  status: AppointmentStatus
): AppointmentAction[] {
  return APPOINTMENT_TRANSITIONS[status] ?? [];
}

export function canPerformAppointmentAction(
  status: AppointmentStatus,
  action: AppointmentAction
): boolean {
  return getAvailableAppointmentActions(status).includes(action);
}

export const APPOINTMENT_ACTION_LABELS: Record<AppointmentAction, string> = {
  confirm: "Confirm",
  cancel: "Cancel",
  complete: "Complete",
  "no-show": "Mark as No-Show",
};
