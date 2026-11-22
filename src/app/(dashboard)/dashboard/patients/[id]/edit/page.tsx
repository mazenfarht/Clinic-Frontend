"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import PatientForm from "@/features/patients/components/PatientForm";
import {
  usePatient,
  useUpdatePatient,
} from "@/features/patients/hooks/usePatients";

import type { UpdatePatientInput } from "@/features/patients/types/patients.types";

export default function EditPatientPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const { data: patient, isPending, isError, error } = usePatient(id);
  const updatePatient = useUpdatePatient();

  async function handleUpdate(payload: UpdatePatientInput) {
    await updatePatient.mutateAsync({ id, payload });
    router.push(`/dashboard/patients/${id}`);
  }

  if (isPending) {
    return <main className="p-6 text-slate-500">Loading patient...</main>;
  }

  if (isError || !patient) {
    return (
      <main className="p-6 text-red-600">
        {error?.message || "Patient not found."}
      </main>
    );
  }

  if (patient.deletedAt) {
    return (
      <main className="space-y-3 p-6">
        <p className="text-red-600">
          Deleted patients cannot be edited. Restore the patient first.
        </p>
        <Link
          href={`/dashboard/patients/${id}`}
          className="text-blue-600 underline"
        >
          Back to patient
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <Link
          href={`/dashboard/patients/${id}`}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Patient
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">Edit Patient</h1>
        <p className="mt-1 text-sm text-slate-500">{patient.fullName}</p>
      </div>

      {updatePatient.isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {updatePatient.error.message || "Failed to update patient."}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <PatientForm
          initialData={patient}
          isSubmitting={updatePatient.isPending}
          submitLabel="Save Changes"
          onSubmit={async (payload) => {
            await handleUpdate(payload as UpdatePatientInput);
          }}
        />
      </div>
    </main>
  );
}
