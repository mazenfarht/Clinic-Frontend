"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import PatientForm from "@/features/patients/components/PatientForm";
import { useCreatePatient } from "@/features/patients/hooks/usePatients";

import type { CreatePatientInput } from "@/features/patients/types/patients.types";

export default function NewPatientPage() {
  const router = useRouter();
  const createPatient = useCreatePatient();

  async function handleCreate(payload: CreatePatientInput) {
    const patient = await createPatient.mutateAsync(payload);
    router.push(`/dashboard/patients/${patient.id}`);
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <Link
          href="/dashboard/patients"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Patients
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Add New Patient
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter the patient&apos;s information
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <PatientForm
          isSubmitting={createPatient.isPending}
          submitLabel="Create Patient"
          onSubmit={async (payload) => {
            await handleCreate(payload as CreatePatientInput);
          }}
        />
      </div>
    </main>
  );
}
