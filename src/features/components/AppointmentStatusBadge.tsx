import { AppointmentStatus } from "@/types/enums";

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus;
}

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  [AppointmentStatus.SCHEDULED]: "bg-blue-100 text-blue-700",

  [AppointmentStatus.CONFIRMED]: "bg-green-100 text-green-700",

  [AppointmentStatus.COMPLETED]: "bg-teal-100 text-teal-700",

  [AppointmentStatus.CANCELLED]: "bg-red-100 text-red-700",

  [AppointmentStatus.NO_SHOW]: "bg-orange-100 text-orange-700",
};

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  [AppointmentStatus.SCHEDULED]: "Scheduled",
  [AppointmentStatus.CONFIRMED]: "Confirmed",
  [AppointmentStatus.COMPLETED]: "Completed",
  [AppointmentStatus.CANCELLED]: "Cancelled",
  [AppointmentStatus.NO_SHOW]: "No Show",
};

export default function AppointmentStatusBadge({
  status,
}: AppointmentStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
