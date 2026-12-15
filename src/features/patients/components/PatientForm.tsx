"use client";

import { useState } from "react";
import { useServerFormErrors } from "@/hooks/useServerFormErrors";
import { getTodayInCairo } from "@/lib/utils/date";
import { Gender } from "@/types/enums";

import type {
  CreatePatientInput,
  Patient,
  UpdatePatientInput,
} from "../types/patients.types";

interface PatientFormProps {
  initialData?: Patient;
  isSubmitting: boolean;
  submitLabel: string;
  onSubmit: (payload: CreatePatientInput | UpdatePatientInput) => Promise<void>;
}

export default function PatientForm({
  initialData,
  isSubmitting,
  submitLabel,
  onSubmit,
}: PatientFormProps) {
  const [fullName, setFullName] = useState(initialData?.fullName ?? "");
  const [phone, setPhone] = useState(initialData?.phone ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(
    initialData?.dateOfBirth.slice(0, 10) ?? ""
  );
  const [gender, setGender] = useState<Gender>(
    initialData?.gender ?? Gender.MALE
  );
  const [mrn, setMrn] = useState(initialData?.mrn ?? "");
  const [address, setAddress] = useState(initialData?.address ?? "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [formError, setFormError] = useState("");

  const {
    fieldErrors,
    setErrorsFromApiError,
    getFieldError,
    clearFieldError,
    clearAllErrors,
  } = useServerFormErrors();

  const formFields = [
    "fullName",
    "phone",
    "dateOfBirth",
    "gender",
    "address",
    "notes",
    ...(initialData ? [] : ["mrn"]),
  ];

  // Errors for fields this form does not show are listed at the top.
  const otherErrors = Object.entries(fieldErrors).filter(
    ([field]) => !formFields.includes(field)
  );

  const today = getTodayInCairo();

  function renderFieldError(field: string) {
    const message = getFieldError(field);

    if (!message) return null;

    return (
      <span role="alert" className="mt-1 block text-xs text-red-600">
        {message}
      </span>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    clearAllErrors();

    if (fullName.trim().length < 2 || fullName.trim().length > 100) {
      setFormError("Full name must be between 2 and 100 characters.");
      return;
    }

    if (
      phone.length < 7 ||
      phone.length > 20 ||
      !/^\+?[0-9\s\-().]+$/.test(phone)
    ) {
      setFormError("Enter a valid phone number.");
      return;
    }

    if (
      !dateOfBirth ||
      dateOfBirth <= "1900-01-01" ||
      dateOfBirth >= today
    ) {
      setFormError("Enter a valid date of birth in the past.");
      return;
    }

    if (address.length > 255 || notes.length > 1000) {
      setFormError("Address or notes exceed the allowed length.");
      return;
    }

    const commonPayload = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      dateOfBirth,
      gender,
      address: address.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    try {
      if (initialData) {
        await onSubmit({
          ...commonPayload,
          address: commonPayload.address ?? null,
          notes: commonPayload.notes ?? null,
        });
      } else {
        await onSubmit({
          ...commonPayload,
          ...(mrn.trim() ? { mrn: mrn.trim() } : {}),
        });
      }
    } catch (error) {
      setFormError(setErrorsFromApiError(error));
    }
  }

  const fieldClass =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "text-sm font-medium text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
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

      <div className="grid gap-5 md:grid-cols-2">
        <label className={labelClass}>
          Full Name *
          <input
            required
            minLength={2}
            maxLength={100}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError("fullName");
            }}
            aria-invalid={Boolean(getFieldError("fullName"))}
            className={fieldClass}
            placeholder="Patient full name"
          />
          {renderFieldError("fullName")}
        </label>

        <label className={labelClass}>
          Phone Number *
          <input
            required
            minLength={7}
            maxLength={20}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFieldError("phone");
            }}
            aria-invalid={Boolean(getFieldError("phone"))}
            className={fieldClass}
            placeholder="+201xxxxxxxxx"
          />
          {renderFieldError("phone")}
        </label>

        <label className={labelClass}>
          Date of Birth *
          <input
            required
            type="date"
            value={dateOfBirth}
            max={today}
            onChange={(e) => {
              setDateOfBirth(e.target.value);
              clearFieldError("dateOfBirth");
            }}
            aria-invalid={Boolean(getFieldError("dateOfBirth"))}
            className={fieldClass}
          />
          {renderFieldError("dateOfBirth")}
        </label>

        <label className={labelClass}>
          Gender *
          <select
            value={gender}
            onChange={(e) => {
              setGender(e.target.value as Gender);
              clearFieldError("gender");
            }}
            aria-invalid={Boolean(getFieldError("gender"))}
            className={fieldClass}
          >
            <option value={Gender.MALE}>Male</option>
            <option value={Gender.FEMALE}>Female</option>
            <option value={Gender.OTHER}>Other</option>
          </select>
          {renderFieldError("gender")}
        </label>

        {!initialData && (
          <label className={labelClass}>
            MRN
            <input
              maxLength={100}
              value={mrn}
              onChange={(e) => {
                setMrn(e.target.value);
                clearFieldError("mrn");
              }}
              aria-invalid={Boolean(getFieldError("mrn"))}
              className={fieldClass}
              placeholder="Leave empty for automatic generation"
            />
            {renderFieldError("mrn")}
          </label>
        )}

        <label className={labelClass}>
          Address
          <input
            maxLength={255}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              clearFieldError("address");
            }}
            aria-invalid={Boolean(getFieldError("address"))}
            className={fieldClass}
            placeholder="Patient address"
          />
          {renderFieldError("address")}
        </label>
      </div>

      <label className={labelClass}>
        Notes
        <textarea
          maxLength={1000}
          rows={4}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            clearFieldError("notes");
          }}
          aria-invalid={Boolean(getFieldError("notes"))}
          className={fieldClass}
          placeholder="Additional notes..."
        />
        {renderFieldError("notes")}
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
