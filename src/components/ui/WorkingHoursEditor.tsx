"use client";

import { Input } from "@/components/ui/Input";
import { WEEK_DAYS, WEEK_DAY_LABELS } from "@/lib/utils/workingHours";
import type { WorkingDay, WorkingHours } from "@/types/common.types";

interface WorkingHoursEditorProps {
  value: WorkingHours;
  onChange: (value: WorkingHours) => void;
  /** Field errors keyed like the API, e.g. "workingHours.monday.close". */
  errors?: Record<string, string>;
  errorPrefix?: string;
  disabled?: boolean;
}

export function WorkingHoursEditor({
  value,
  onChange,
  errors = {},
  errorPrefix = "workingHours",
  disabled = false,
}: WorkingHoursEditorProps) {
  function updateDay(day: (typeof WEEK_DAYS)[number], changes: Partial<WorkingDay>) {
    onChange({ ...value, [day]: { ...value[day], ...changes } });
  }

  return (
    <fieldset disabled={disabled} className="space-y-2">
      <legend className="text-sm font-medium text-slate-700">
        Working hours
      </legend>

      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
        {WEEK_DAYS.map((day) => {
          const schedule = value[day];
          const label = WEEK_DAY_LABELS[day];

          // Times of a closed day stay editable, because the API still checks
          // their format.
          const timeClass = schedule.isOpen ? "" : "opacity-60";

          return (
            <div
              key={day}
              className="grid items-start gap-3 p-3 sm:grid-cols-[10rem_1fr_1fr]"
            >
              <label className="flex items-center gap-2 pt-2 text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={schedule.isOpen}
                  aria-label={`${label} is open`}
                  onChange={(event) =>
                    updateDay(day, { isOpen: event.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
                {label}
                {!schedule.isOpen && (
                  <span className="text-xs font-normal text-slate-500">
                    Closed
                  </span>
                )}
              </label>

              <Input
                type="time"
                aria-label={`${label} opening time`}
                value={schedule.open}
                className={timeClass}
                error={errors[`${errorPrefix}.${day}.open`]}
                onChange={(event) =>
                  updateDay(day, { open: event.target.value })
                }
              />

              <Input
                type="time"
                aria-label={`${label} closing time`}
                value={schedule.close}
                className={timeClass}
                error={errors[`${errorPrefix}.${day}.close`]}
                onChange={(event) =>
                  updateDay(day, { close: event.target.value })
                }
              />
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
