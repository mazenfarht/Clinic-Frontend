"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { AppointmentForm } from "@/features/appointments/components/AppointmentForm";

import {
  useAppointment,
  useUpdateAppointment,
} from "@/features/appointments/hooks/useAppointments";

import { getAvailableAppointmentActions } from "@/features/appointments/utils/statusTransitions";

import { LoadingState } from "@/components/ui/LoadingState";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";

import type { UpdateAppointmentInput } from "@/features/appointments/types/appointments.types";

export default function EditAppointmentPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const id = params.id;

  const {
    data: appointment,
    isPending,
    isError,
    error,
    refetch,
  } = useAppointment(id);

  const updateAppointment = useUpdateAppointment();

  async function handleUpdate(payload: UpdateAppointmentInput) {
    await updateAppointment.mutateAsync({
      id,
      payload,
    });

    router.push(`/dashboard/appointments/${id}`);
  }

  if (isPending) {
    return <LoadingState />;
  }

  if (isError || !appointment) {
    return (
      <main className="space-y-4">
        <ApiErrorAlert error={error} />

        <button
          onClick={() => refetch()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
        >
          Retry
        </button>
      </main>
    );
  }

  const canEdit = getAvailableAppointmentActions(appointment.status).length > 0;

  if (!canEdit) {
    return (
      <main className="space-y-4">
        <p className="text-sm text-red-600">
          Only scheduled or confirmed appointments can be edited.
        </p>

        <Link
          href={`/dashboard/appointments/${id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          Back to Appointment
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href={`/dashboard/appointments/${id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Appointment
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Edit Appointment
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Update appointment information.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <AppointmentForm
          initialData={appointment}
          isSubmitting={updateAppointment.isPending}
          submitLabel="Save Changes"
          onSubmit={async (payload) => {
            await handleUpdate(payload as UpdateAppointmentInput);
          }}
        />
      </div>
    </main>
  );
}
