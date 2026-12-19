import { formatTime } from "@/lib/utils/time";
import {
  WEEK_DAYS,
  WEEK_DAY_LABELS,
  normalizeWorkingHours,
} from "@/lib/utils/workingHours";
import { WaitingScreenMode } from "@/types/enums";
import type { ClinicSettings } from "../types/settings.types";

export const WAITING_SCREEN_LABELS: Record<WaitingScreenMode, string> = {
  [WaitingScreenMode.NUMBERS]: "Queue numbers only",
  [WaitingScreenMode.NAMES]: "Queue numbers and masked names",
};

interface ClinicSettingsViewProps {
  settings: ClinicSettings;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="mt-1 break-words font-medium text-slate-800">{value}</dd>
    </div>
  );
}

export function ClinicSettingsView({ settings }: ClinicSettingsViewProps) {
  const { clinic } = settings;
  const hours = normalizeWorkingHours(settings.workingHours);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Clinic details
        </h2>

        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <Detail label="Name" value={clinic.name} />
          <Detail label="Phone" value={clinic.phone || "Not set"} />
          <Detail label="Email" value={clinic.email || "Not set"} />
          <Detail label="Address" value={clinic.address || "Not set"} />
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Scheduling</h2>

        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <Detail
            label="Max patients per day"
            value={String(settings.maxPatientsPerDay)}
          />
          <Detail
            label="Appointment duration"
            value={`${settings.appointmentDuration} min`}
          />
          <Detail label="Grace period" value={`${settings.gracePeriod} min`} />
          <Detail
            label="Delay threshold"
            value={`${settings.delayThreshold} min`}
          />
          <Detail
            label="Waiting screen shows"
            value={WAITING_SCREEN_LABELS[settings.waitingScreenMode]}
          />
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Working hours
        </h2>

        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          {WEEK_DAYS.map((day) => (
            <div key={day} className="flex justify-between gap-4 py-2">
              <dt className="text-slate-700">{WEEK_DAY_LABELS[day]}</dt>
              <dd className="font-medium text-slate-800">
                {hours[day].isOpen
                  ? `${formatTime(hours[day].open)} – ${formatTime(hours[day].close)}`
                  : "Closed"}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
