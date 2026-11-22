"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import {
  useDeletePatient,
  usePatient,
  useRestorePatient,
} from "@/features/patients/hooks/usePatients";

export default function PatientDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const { data: patient, isPending, isError, error, refetch } = usePatient(id);

  const deletePatient = useDeletePatient();
  const restorePatient = useRestorePatient();

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this patient?")) {
      return;
    }

    await deletePatient.mutateAsync(id);
    router.push("/dashboard/patients");
  }

  async function handleRestore() {
    if (!window.confirm("Restore this patient?")) return;

    await restorePatient.mutateAsync(id);
    await refetch();
  }

  if (isPending) {
    return <main className="p-6 text-slate-500">Loading patient...</main>;
  }

  if (isError || !patient) {
    return (
      <main className="space-y-3 p-6">
        <p className="text-red-600">{error?.message || "Patient not found."}</p>
        <button onClick={() => refetch()} className="text-blue-600 underline">
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="space-y-6 p-6">
      <div>
        <Link
          href="/dashboard/patients"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Patients
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {patient.fullName}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Patient MRN: {patient.mrn}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {!patient.deletedAt && (
              <>
                <Link
                  href={`/dashboard/patients/${id}/edit`}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                >
                  Edit Patient
                </Link>

                <button
                  onClick={handleDelete}
                  disabled={deletePatient.isPending}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {deletePatient.isPending ? "Deleting..." : "Delete"}
                </button>
              </>
            )}

            {patient.deletedAt && (
              <button
                onClick={handleRestore}
                disabled={restorePatient.isPending}
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {restorePatient.isPending ? "Restoring..." : "Restore Patient"}
              </button>
            )}
          </div>
        </div>
      </div>

      {patient.deletedAt && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          This patient has been deleted. You can restore the record.
        </div>
      )}

      {(deletePatient.isError || restorePatient.isError) && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {(deletePatient.error || restorePatient.error)?.message ||
            "The operation failed."}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">
          Personal Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Full Name" value={patient.fullName} />
          <Info label="MRN" value={patient.mrn} />
          <Info label="Phone" value={patient.phone} />
          <Info
            label="Date of Birth"
            value={patient.dateOfBirth.slice(0, 10)}
          />
          <Info label="Gender" value={patient.gender} />
          <Info label="Address" value={patient.address || "—"} />
          <Info label="Created At" value={patient.createdAt.slice(0, 10)} />
          <Info label="Created By" value={patient.createdBy?.fullName || "—"} />
          <Info label="Updated By" value={patient.updatedBy?.fullName || "—"} />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-sm font-medium text-slate-500">Notes</p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
            {patient.notes || "No notes"}
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Recent Visits</h2>

          {patient.visits?.length ? (
            <div className="space-y-3">
              {patient.visits.map((visit) => (
                <div
                  key={visit.id}
                  className="rounded-lg border border-slate-100 p-4"
                >
                  <p className="text-sm font-medium">
                    {visit.visitDate?.slice(0, 10) || "Visit"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">ID: {visit.id}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No visits found.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Recent Appointments</h2>

          {patient.appointments?.length ? (
            <div className="space-y-3">
              {patient.appointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="rounded-lg border border-slate-100 p-4"
                >
                  <p className="text-sm font-medium">
                    {appointment.appointmentDate?.slice(0, 10) || "Appointment"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {appointment.appointmentTime || ""}
                    {appointment.status ? ` · ${appointment.status}` : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No appointments found.</p>
          )}
        </div>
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
