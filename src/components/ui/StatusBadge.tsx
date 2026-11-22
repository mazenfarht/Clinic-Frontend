import { cn } from "@/lib/utils/cn";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusStyles: Record<string, string> = {
  WAITING: "bg-amber-100 text-amber-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  SERVED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",

  SCHEDULED: "bg-sky-100 text-sky-800",
  CONFIRMED: "bg-indigo-100 text-indigo-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  NO_SHOW: "bg-orange-100 text-orange-800",

  MALE: "bg-blue-100 text-blue-800",
  FEMALE: "bg-pink-100 text-pink-800",
  OTHER: "bg-slate-100 text-slate-700",

  ACTIVE: "bg-emerald-100 text-emerald-800",
  INACTIVE: "bg-slate-100 text-slate-600",
};

const statusLabels: Record<string, string> = {
  WAITING: "Waiting",
  IN_PROGRESS: "In Progress",
  SERVED: "Served",
  CANCELLED: "Cancelled",

  SCHEDULED: "Scheduled",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  NO_SHOW: "No Show",

  MALE: "Male",
  FEMALE: "Female",
  OTHER: "Other",

  ACTIVE: "Active",
  INACTIVE: "Inactive",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalizedStatus = status.toUpperCase();

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        statusStyles[normalizedStatus] ?? "bg-slate-100 text-slate-700",
        className
      )}
    >
      {statusLabels[normalizedStatus] ?? status.replaceAll("_", " ")}
    </span>
  );
}
