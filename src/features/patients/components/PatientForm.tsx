"use client";

import { useEffect, useState } from "react";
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
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [mrn, setMrn] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!initialData) return;

    setFullName(initialData.fullName);
    setPhone(initialData.phone);
    setDateOfBirth(initialData.dateOfBirth.slice(0, 10));
    setGender(initialData.gender);
    setMrn(initialData.mrn);
    setAddress(initialData.address ?? "");
    setNotes(initialData.notes ?? "");
  }, [initialData]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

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
      dateOfBirth >= new Date().toLocaleDateString("en-CA")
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
      setFormError(
        error instanceof Error ? error.message : "Something went wrong."
      );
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
            onChange={(e) => setFullName(e.target.value)}
            className={fieldClass}
            placeholder="Patient full name"
          />
        </label>

        <label className={labelClass}>
          Phone Number *
          <input
            required
            minLength={7}
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={fieldClass}
            placeholder="+201xxxxxxxxx"
          />
        </label>

        <label className={labelClass}>
          Date of Birth *
          <input
            required
            type="date"
            value={dateOfBirth}
            max={new Date().toLocaleDateString("en-CA")}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          Gender *
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as Gender)}
            className={fieldClass}
          >
            <option value={Gender.MALE}>Male</option>
            <option value={Gender.FEMALE}>Female</option>
            <option value={Gender.OTHER}>Other</option>
          </select>
        </label>

        {!initialData && (
          <label className={labelClass}>
            MRN
            <input
              maxLength={100}
              value={mrn}
              onChange={(e) => setMrn(e.target.value)}
              className={fieldClass}
              placeholder="Leave empty for automatic generation"
            />
          </label>
        )}

        <label className={labelClass}>
          Address
          <input
            maxLength={255}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={fieldClass}
            placeholder="Patient address"
          />
        </label>
      </div>

      <label className={labelClass}>
        Notes
        <textarea
          maxLength={1000}
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={fieldClass}
          placeholder="Additional notes..."
        />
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
