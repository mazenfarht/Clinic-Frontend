"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { WorkingHoursEditor } from "@/components/ui/WorkingHoursEditor";
import { CLINIC_SETTINGS_RULES } from "@/config/constants";
import { useServerFormErrors } from "@/hooks/useServerFormErrors";
import { WaitingScreenMode } from "@/types/enums";
import type {
  ClinicSettings,
  UpdateClinicSettingsInput,
} from "../types/settings.types";
import {
  buildSettingsPayload,
  toFormState,
  validateClinicSettingsForm,
  type ClinicSettingsFormState,
} from "../utils/settingsForm";
import { WAITING_SCREEN_LABELS } from "./ClinicSettingsView";

const WORKING_HOURS_PREFIX = "workingHours.";

const FORM_FIELDS = [
  "name",
  "phone",
  "email",
  "address",
  "maxPatientsPerDay",
  "appointmentDuration",
  "gracePeriod",
  "delayThreshold",
  "waitingScreenMode",
];

const WAITING_SCREEN_OPTIONS = Object.values(WaitingScreenMode).map((mode) => ({
  value: mode,
  label: WAITING_SCREEN_LABELS[mode],
}));

const rangeHint = (range: { MIN: number; MAX: number }) =>
  `Minutes, from ${range.MIN} to ${range.MAX}`;

interface ClinicSettingsFormProps {
  settings: ClinicSettings;
  /** Rejects with the API error when saving fails. */
  onSubmit: (payload: UpdateClinicSettingsInput) => Promise<void>;
  onCancel: () => void;
}

export function ClinicSettingsForm({
  settings,
  onSubmit,
  onCancel,
}: ClinicSettingsFormProps) {
  const [state, setState] = useState<ClinicSettingsFormState>(() =>
    toFormState(settings)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const {
    fieldErrors,
    setFieldErrors,
    setErrorsFromApiError,
    getFieldError,
    clearFieldError,
    clearAllErrors,
  } = useServerFormErrors();

  // Server errors for fields this form does not show are listed in the alert.
  const otherErrors = Object.entries(fieldErrors).filter(
    ([field]) =>
      !FORM_FIELDS.includes(field) && !field.startsWith(WORKING_HOURS_PREFIX)
  );

  function updateField<K extends keyof ClinicSettingsFormState>(
    field: K,
    value: ClinicSettingsFormState[K]
  ) {
    setState((previous) => ({ ...previous, [field]: value }));
    clearFieldError(field);
  }

  function handleHoursChange(workingHours: ClinicSettingsFormState["workingHours"]) {
    setState((previous) => ({ ...previous, workingHours }));
    setFieldErrors((previous) =>
      Object.fromEntries(
        Object.entries(previous).filter(
          ([field]) => !field.startsWith(WORKING_HOURS_PREFIX)
        )
      )
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFormError("");
    clearAllErrors();

    const errors = validateClinicSettingsForm(state);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix the highlighted fields.");
      return;
    }

    const payload = buildSettingsPayload(state, settings);

    if (Object.keys(payload).length === 0) {
      setFormError("There are no changes to save.");
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit(payload);
    } catch (error) {
      setFormError(setErrorsFromApiError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const sectionClass = "rounded-xl border border-slate-200 bg-white p-6";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {formError}

          {otherErrors.length > 0 && (
            <ul className="mt-2 list-inside list-disc">
              {otherErrors.map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <section className={sectionClass}>
        <h2 className="text-base font-semibold text-slate-900">
          Clinic details
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Clinic name"
            required
            value={state.name}
            error={getFieldError("name")}
            onChange={(event) => updateField("name", event.target.value)}
          />

          <Input
            label="Phone"
            type="tel"
            autoComplete="off"
            value={state.phone}
            error={getFieldError("phone")}
            onChange={(event) => updateField("phone", event.target.value)}
          />

          <Input
            label="Email"
            type="email"
            autoComplete="off"
            value={state.email}
            error={getFieldError("email")}
            onChange={(event) => updateField("email", event.target.value)}
          />

          <Input
            label="Address"
            value={state.address}
            error={getFieldError("address")}
            onChange={(event) => updateField("address", event.target.value)}
          />
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Leave phone, email or address empty to clear it.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className="text-base font-semibold text-slate-900">Scheduling</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Max patients per day"
            type="number"
            inputMode="numeric"
            required
            value={state.maxPatientsPerDay}
            hint={`From ${CLINIC_SETTINGS_RULES.MAX_PATIENTS_PER_DAY.MIN} to ${CLINIC_SETTINGS_RULES.MAX_PATIENTS_PER_DAY.MAX}`}
            error={getFieldError("maxPatientsPerDay")}
            onChange={(event) =>
              updateField("maxPatientsPerDay", event.target.value)
            }
          />

          <Input
            label="Appointment duration"
            type="number"
            inputMode="numeric"
            required
            value={state.appointmentDuration}
            hint={rangeHint(CLINIC_SETTINGS_RULES.APPOINTMENT_DURATION)}
            error={getFieldError("appointmentDuration")}
            onChange={(event) =>
              updateField("appointmentDuration", event.target.value)
            }
          />

          <Input
            label="Grace period"
            type="number"
            inputMode="numeric"
            required
            value={state.gracePeriod}
            hint={`Late-arrival tolerance. ${rangeHint(CLINIC_SETTINGS_RULES.GRACE_PERIOD)}`}
            error={getFieldError("gracePeriod")}
            onChange={(event) => updateField("gracePeriod", event.target.value)}
          />

          <Input
            label="Delay threshold"
            type="number"
            inputMode="numeric"
            required
            value={state.delayThreshold}
            hint={`Wait before a delay is flagged. ${rangeHint(CLINIC_SETTINGS_RULES.DELAY_THRESHOLD)}`}
            error={getFieldError("delayThreshold")}
            onChange={(event) =>
              updateField("delayThreshold", event.target.value)
            }
          />

          <Select
            label="Waiting screen shows"
            options={WAITING_SCREEN_OPTIONS}
            value={state.waitingScreenMode}
            hint="What the public waiting-room screen displays"
            error={getFieldError("waitingScreenMode")}
            onChange={(event) =>
              updateField(
                "waitingScreenMode",
                event.target.value as WaitingScreenMode
              )
            }
          />
        </div>
      </section>

      <section className={sectionClass}>
        <WorkingHoursEditor
          value={state.workingHours}
          onChange={handleHoursChange}
          errors={fieldErrors}
        />
      </section>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>

        <Button type="submit" loading={isSubmitting} loadingText="Saving...">
          Save changes
        </Button>
      </div>
    </form>
  );
}
