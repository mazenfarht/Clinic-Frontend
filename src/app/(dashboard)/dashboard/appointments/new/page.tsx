"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import AppointmentForm from "@/features/appointments/components/AppointmentForm";
import { useCreateAppointment } from "@/features/appointments/hooks/useAppointments";

import type { CreateAppointmentInput } from "@/features/appointments/types/appointments.types";

export default function NewAppointmentPage() {
  const router = useRouter();
  const createAppointment = useCreateAppointment();

  async function handleCreate(payload: CreateAppointmentInput) {
    const appointment = await createAppointment.mutateAsync(payload);

    router.push(`/dashboard/appointments/${appointment.id}`);
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/dashboard/appointments"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Appointments
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          New Appointment
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Create a new appointment for a patient.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <AppointmentForm
          isSubmitting={createAppointment.isPending}
          submitLabel="Create Appointment"
          onSubmit={async (payload) => {
            await handleCreate(payload as CreateAppointmentInput);
          }}
        />
      </div>
    </main>
  );
}
