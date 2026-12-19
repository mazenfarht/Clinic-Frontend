"use client";

import type { Appointment } from "../appointments/types/appointments.types";
import { useAppointmentAction } from "../appointments/hooks/useAppointments";
import {
  APPOINTMENT_ACTION_LABELS,
  getAvailableAppointmentActions,
} from "../appointments/utils/statusTransitions";

interface AppointmentActionsProps {
  appointment: Appointment;
}

const ACTION_CONFIRMATIONS = {
  confirm: "Confirm this appointment?",
  cancel: "Cancel this appointment?",
  complete: "Mark this appointment as completed?",
  "no-show": "Mark this appointment as no-show?",
};

export default function AppointmentActions({
  appointment,
}: AppointmentActionsProps) {
  const actionMutation = useAppointmentAction();

  const actions = getAvailableAppointmentActions(appointment.status);

  async function handleAction(action: (typeof actions)[number]) {
    if (!window.confirm(ACTION_CONFIRMATIONS[action])) return;

    actionMutation.mutate({
      id: appointment.id,
      action,
    });
  }

  if (actions.length === 0) {
    return <span className="text-xs text-slate-400">No available actions</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          disabled={actionMutation.isPending}
          onClick={() => handleAction(action)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {actionMutation.isPending
            ? "Processing..."
            : APPOINTMENT_ACTION_LABELS[action]}
        </button>
      ))}

      {actionMutation.isError && (
        <p className="w-full text-xs text-red-600">
          {actionMutation.error.message || "Action failed."}
        </p>
      )}
    </div>
  );
}
