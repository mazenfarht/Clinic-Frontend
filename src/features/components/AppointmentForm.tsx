"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/hooks/useAuth";
import { useDoctors } from "@/features/doctors/hooks/useDoctors";
import { usePatients } from "@/features/patients/hooks/usePatients";
import { Role } from "@/types/enums";

import type {
  Appointment,
  CreateAppointmentInput,
  UpdateAppointmentInput,
} from "../appointments/types/appointments.types";

interface AppointmentFormProps {
  initialData?: Appointment;
  isSubmitting: boolean;
  submitLabel: string;
  onSubmit: (
    payload: CreateAppointmentInput | UpdateAppointmentInput
  ) => Promise<void>;
}

export default function AppointmentForm({
  initialData,
  isSubmitting,
  submitLabel,
  onSubmit,
}: AppointmentFormProps) {
  const { user } = useAuth();

  const isDoctor = user?.role === Role.DOCTOR;

  const { data: patientsData, isPending: patientsLoading } = usePatients({
    limit: 100,
  });

  const { data: doctors, isPending: doctorsLoading } = useDoctors();

  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (initialData) {
      // Copies the loaded appointment into the form; Phase 5 rebuilds this form.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPatientId(initialData.patientId);
      setDoctorId(initialData.doctorId ?? "");
      setAppointmentDate(initialData.appointmentDate.slice(0, 10));
      setAppointmentTime(initialData.appointmentTime.slice(11, 16));
      setNotes(initialData.notes ?? "");
      return;
    }

    if (isDoctor && user?.id && doctors) {
      const currentDoctor = doctors.find(
        (doctor) => doctor.user.id === user.id
      );

      if (currentDoctor) {
        setDoctorId(currentDoctor.id);
      }
    }
  }, [initialData, isDoctor, user?.id, doctors]);

  const today = new Date().toLocaleDateString("en-CA");

  const fieldClass =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";

  const labelClass = "block text-sm font-medium text-slate-700";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!initialData && !patientId) {
      setFormError("Please select a patient.");
      return;
    }

    if (!doctorId) {
      setFormError("Please select a doctor.");
      return;
    }

    if (!appointmentDate || appointmentDate < today) {
      setFormError("Appointment date cannot be in the past.");
      return;
    }

    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(appointmentTime)) {
      setFormError("Please enter a valid appointment time.");
      return;
    }

    if (notes.length > 1000) {
      setFormError("Notes must not exceed 1000 characters.");
      return;
    }

    try {
      if (initialData) {
        await onSubmit({
          doctorId,
          appointmentDate,
          appointmentTime,
          notes: notes.trim() || null,
        });
      } else {
        await onSubmit({
          patientId,
          doctorId,
          appointmentDate,
          appointmentTime,
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        });
      }
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to save appointment."
      );
    }
  }

  if (patientsLoading || doctorsLoading) {
    return (
      <div className="rounded-lg border bg-white p-6 text-sm text-slate-500">
        Loading patients and doctors...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {!initialData && (
          <label className={labelClass}>
            Patient *
            <select
              required
              value={patientId}
              onChange={(event) => setPatientId(event.target.value)}
              className={fieldClass}
            >
              <option value="">Select patient</option>
              {patientsData?.data.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.fullName} — {patient.mrn}
                </option>
              ))}
            </select>
          </label>
        )}

        {!isDoctor && (
          <label className={labelClass}>
            Doctor *
            <select
              required
              value={doctorId}
              onChange={(event) => setDoctorId(event.target.value)}
              className={fieldClass}
            >
              <option value="">Select doctor</option>
              {doctors?.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.user.fullName}
                </option>
              ))}
            </select>
          </label>
        )}

        {isDoctor && (
          <div className={labelClass}>
            Doctor
            <div className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm">
              {doctors?.find((doctor) => doctor.id === doctorId)?.user
                .fullName ?? "Your doctor account"}
            </div>
          </div>
        )}

        <label className={labelClass}>
          Appointment Date *
          <input
            required
            type="date"
            min={today}
            value={appointmentDate}
            onChange={(event) => setAppointmentDate(event.target.value)}
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          Appointment Time *
          <input
            required
            type="time"
            value={appointmentTime}
            onChange={(event) => setAppointmentTime(event.target.value)}
            className={fieldClass}
          />
        </label>
      </div>

      <label className={labelClass}>
        Notes
        <textarea
          rows={4}
          maxLength={1000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className={fieldClass}
          placeholder="Additional appointment notes..."
        />
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || doctors?.length === 0}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
