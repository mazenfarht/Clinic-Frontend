"use client";

import Link from "next/link";
import { useState } from "react";

import { Gender } from "@/types/enums";
import {
  usePatients,
  useRestorePatient,
} from "@/features/patients/hooks/usePatients";

export default function PatientsPage() {
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [page, setPage] = useState(1);

  const restorePatient = useRestorePatient();

  const { data, isPending, isError, error, refetch, isFetching } = usePatients({
    search: search.trim() || undefined,
    gender: (gender || undefined) as Gender | undefined,
    includeDeleted,
    page,
    limit: 10,
  });

  function handleRestore(patientId: string) {
    if (!window.confirm("Restore this patient?")) return;
    restorePatient.mutate(patientId);
  }

  return (
    <main className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your clinic patients
          </p>
        </div>

        <Link
          href="/dashboard/patients/new"
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Add Patient
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name, phone or MRN..."
          className="min-w-56 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <select
          value={gender}
          onChange={(e) => {
            setGender(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All genders</option>
          <option value={Gender.MALE}>Male</option>
          <option value={Gender.FEMALE}>Female</option>
          <option value={Gender.OTHER}>Other</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={includeDeleted}
            onChange={(e) => {
              setIncludeDeleted(e.target.checked);
              setPage(1);
            }}
          />
          Include deleted
        </label>
      </div>

      {restorePatient.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {restorePatient.error.message || "Failed to restore patient. Please try again."}
        </div>
      )}

      {isPending ? (
        <div className="rounded-xl border bg-white p-10 text-center text-slate-500">
          Loading patients...
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <p>{error.message || "Failed to load patients."}</p>
          <button onClick={() => refetch()} className="mt-3 underline">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {data.data.length === 0 ? (
              <div className="p-10 text-center text-slate-500">
                No patients found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-5 py-4">MRN</th>
                      <th className="px-5 py-4">Patient</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4">Gender</th>
                      <th className="px-5 py-4">Date of Birth</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {data.data.map((patient) => (
                      <tr key={patient.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4 font-medium">{patient.mrn}</td>
                        <td className="px-5 py-4 font-medium text-slate-900">
                          {patient.fullName}
                        </td>
                        <td className="px-5 py-4">{patient.phone}</td>
                        <td className="px-5 py-4">{patient.gender}</td>
                        <td className="px-5 py-4">
                          {patient.dateOfBirth.slice(0, 10)}
                        </td>
                        <td className="px-5 py-4">
                          {patient.deletedAt ? (
                            <span className="rounded-full bg-red-100 px-3 py-1 text-xs text-red-700">
                              Deleted
                            </span>
                          ) : (
                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {patient.deletedAt ? (
                            <button
                              type="button"
                              onClick={() => handleRestore(patient.id)}
                              disabled={restorePatient.isPending}
                              className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {restorePatient.isPending
                                ? "Restoring..."
                                : "Restore"}
                            </button>
                          ) : (
                            <Link
                              href={`/dashboard/patients/${patient.id}`}
                              className="font-medium text-blue-600 hover:underline"
                            >
                              View
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              {data.meta.total} patients
              {isFetching ? " · Updating..." : ""}
            </p>

            <div className="flex gap-2">
              <button
                disabled={!data.meta.hasPrevPage}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 py-2 text-sm">
                {data.meta.page} / {Math.max(data.meta.totalPages, 1)}
              </span>
              <button
                disabled={!data.meta.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
