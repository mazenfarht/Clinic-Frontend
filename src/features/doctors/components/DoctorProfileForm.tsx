"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { WorkingHoursEditor } from "@/components/ui/WorkingHoursEditor";
import { DOCTOR_PROFILE_RULES } from "@/config/constants";
import { useServerFormErrors } from "@/hooks/useServerFormErrors";
import {
  isSameWorkingHours,
  normalizeWorkingHours,
} from "@/lib/utils/workingHours";
import { useClinicSettings } from "@/features/settings/hooks/useSettings";
import type { WorkingHours } from "@/types/common.types";
import type { Doctor, UpdateDoctorInput } from "../types/doctors.types";
import {
  buildProfilePayload,
  toProfileFormState,
  validateProfileForm,
  type DoctorProfileFormState,
} from "../utils/profileForm";

const WORKING_HOURS_PREFIX = "workingHours.";

const FORM_FIELDS = [
  "specialty",
  "bio",
  "appointmentDuration",
  "isBookable",
];

interface DoctorProfileFormProps {
  doctor: Doctor;
  /** Rejects with the API error when saving fails. */
  onSubmit: (payload: UpdateDoctorInput) => Promise<void>;
  onCancel: () => void;
}

export function DoctorProfileForm({
  doctor,
  onSubmit,
  onCancel,
}: DoctorProfileFormProps) {
  const [initialState] = useState(() => toProfileFormState(doctor));
  const [state, setState] = useState<DoctorProfileFormState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // The clinic's values only add context; the form works without them.
  const { data: clinic } = useClinicSettings();

  const {
    fieldErrors,
    setFieldErrors,
    setErrorsFromApiError,
    getFieldError,
    clearFieldError,
    clearAllErrors,
  } = useServerFormErrors();

  const otherErrors = Object.entries(fieldErrors).filter(
    ([field]) =>
      !FORM_FIELDS.includes(field) && !field.startsWith(WORKING_HOURS_PREFIX)
  );

  function updateField<K extends keyof DoctorProfileFormState>(
    field: K,
    value: DoctorProfileFormState[K]
  ) {
    setState((previous) => ({ ...previous, [field]: value }));
    clearFieldError(field);
  }

  function handleUseClinicHoursChange(useClinicHours: boolean) {
    setState((previous) => {
      // First time switching to custom hours: start from the clinic's hours,
      // not from a blank schedule.
      const untouched = isSameWorkingHours(
        previous.workingHours,
        initialState.workingHours
      );
      const seed: WorkingHours | undefined =
        !useClinicHours && doctor.workingHours === null && untouched && clinic
          ? normalizeWorkingHours(clinic.workingHours)
          : undefined;

      return {
        ...previous,
        useClinicHours,
        workingHours: seed ?? previous.workingHours,
      };
    });
  }

  function handleHoursChange(workingHours: WorkingHours) {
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

    const errors = validateProfileForm(state);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix the highlighted fields.");
      return;
    }

    const payload = buildProfilePayload(state, doctor);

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

  const checkboxClass = "mt-0.5 h-4 w-4 rounded border-slate-300";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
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

      <Input
        label="Specialty"
        required
        value={state.specialty}
        error={getFieldError("specialty")}
        onChange={(event) => updateField("specialty", event.target.value)}
      />

      <Textarea
        label="Bio"
        value={state.bio}
        hint={`${state.bio.trim().length} of ${DOCTOR_PROFILE_RULES.BIO_MAX_LENGTH} characters. Leave empty to clear it.`}
        error={getFieldError("bio")}
        onChange={(event) => updateField("bio", event.target.value)}
      />

      <div className="space-y-3">
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={state.useClinicDuration}
            onChange={(event) => {
              updateField("useClinicDuration", event.target.checked);
              clearFieldError("appointmentDuration");
            }}
            className={checkboxClass}
          />
          <span>
            Use the clinic&apos;s appointment duration
            {clinic ? ` (${clinic.appointmentDuration} min)` : ""}
          </span>
        </label>

        {!state.useClinicDuration && (
          <Input
            label="Appointment duration"
            type="number"
            inputMode="numeric"
            required
            value={state.appointmentDuration}
            hint={`Minutes, from ${DOCTOR_PROFILE_RULES.APPOINTMENT_DURATION.MIN} to ${DOCTOR_PROFILE_RULES.APPOINTMENT_DURATION.MAX}`}
            error={getFieldError("appointmentDuration")}
            onChange={(event) =>
              updateField("appointmentDuration", event.target.value)
            }
          />
        )}
      </div>

      <div className="space-y-3">
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={state.useClinicHours}
            onChange={(event) =>
              handleUseClinicHoursChange(event.target.checked)
            }
            className={checkboxClass}
          />
          <span>Use the clinic&apos;s working hours</span>
        </label>

        {!state.useClinicHours && (
          <WorkingHoursEditor
            value={state.workingHours}
            onChange={handleHoursChange}
            errors={fieldErrors}
          />
        )}
      </div>

      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={state.isBookable}
          onChange={(event) => updateField("isBookable", event.target.checked)}
          className={checkboxClass}
        />
        <span>
          Available for online booking
          <span className="block text-xs text-slate-500">
            When off, patients cannot book you online. Staff can still book
            appointments for you.
          </span>
        </span>
      </label>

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
