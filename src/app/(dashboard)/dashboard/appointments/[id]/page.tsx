"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { useAppointment } from "@/features/appointments/hooks/useAppointments";
import AppointmentActions from "@/features/appointments/components/AppointmentActions";
import AppointmentStatusBadge from "@/features/appointments/components/AppointmentStatusBadge";
import { getAvailableAppointmentActions } from "@/features/appointments/utils/statusTransitions";

import { LoadingState } from "@/components/ui/LoadingState";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";

export default function AppointmentDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const {
    data: appointment,
    isPending,
    isError,
    error,
    refetch,
  } = useAppointment(id);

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

  return (
    <main className="space-y-6">
      <div>
        <Link
          href="/dashboard/appointments"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Appointments
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Appointment Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Appointment ID: {appointment.id}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AppointmentStatusBadge status={appointment.status} />

            {canEdit && (
              <Link
                href={`/dashboard/appointments/${id}/edit`}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Edit Appointment
              </Link>
            )}
          </div>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">
          Appointment Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Date" value={appointment.appointmentDate.slice(0, 10)} />

          <Info
            label="Time"
            value={appointment.appointmentTime.slice(11, 16)}
          />

          <Info label="Status" value={appointment.status} />

          <Info label="Patient" value={appointment.patient.fullName} />

          <Info label="Patient MRN" value={appointment.patient.mrn} />

          <Info label="Patient Phone" value={appointment.patient.phone} />

          <Info
            label="Doctor"
            value={appointment.doctor?.user.fullName ?? "—"}
          />

          <Info
            label="Specialty"
            value={appointment.doctor?.specialty ?? "—"}
          />

          <Info
            label="Created By"
            value={appointment.createdBy?.fullName ?? "—"}
          />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-sm font-medium text-slate-500">
            Appointment Notes
          </p>

          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
            {appointment.notes || "No notes"}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Appointment Actions
        </h2>

        <AppointmentActions appointment={appointment} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Linked Visit
        </h2>

        {appointment.visit ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Info
                label="Visit Date"
                value={appointment.visit.visitDate.slice(0, 10)}
              />

              <Info
                label="Chief Complaint"
                value={appointment.visit.chiefComplaint ?? "—"}
              />

              {appointment.visit.diagnosis !== undefined && (
                <Info
                  label="Diagnosis"
                  value={appointment.visit.diagnosis ?? "—"}
                />
              )}

              {appointment.visit.treatment !== undefined && (
                <Info
                  label="Treatment"
                  value={appointment.visit.treatment ?? "—"}
                />
              )}

              {appointment.visit.prescription !== undefined && (
                <Info
                  label="Prescription"
                  value={appointment.visit.prescription ?? "—"}
                />
              )}
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Visit ID: {appointment.visit.id}
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-500">
            No visit is linked to this appointment yet.
          </p>
        )}
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>

      <p className="mt-1 break-words text-sm font-medium text-slate-900">
        {value}
      </p>
    </div>
  );
}
