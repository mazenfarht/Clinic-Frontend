"use client";

import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/hooks/useAuth";
import { useDoctors } from "@/features/doctors/hooks/useDoctors";
import { useAppointments } from "@/features/appointments/hooks/useAppointments";

import AppointmentTable from "@/features/appointments/components/AppointmentTable";
import { LoadingState } from "@/components/ui/LoadingState";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";

import { AppointmentStatus, Role } from "@/types/enums";

export default function AppointmentsPage() {
  const { user } = useAuth();

  const isReceptionist = user?.role === Role.RECEPTIONIST;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [page, setPage] = useState(1);

  const { data: doctors } = useDoctors();

  const { data, isPending, isError, error, refetch, isFetching } =
    useAppointments({
      search: search.trim() || undefined,
      status: (status || undefined) as AppointmentStatus | undefined,
      date: date || undefined,
      doctorId: isReceptionist ? doctorId || undefined : undefined,
      page,
      limit: 10,
    });

  function resetPage() {
    setPage(1);
  }

  if (isPending) {
    return <LoadingState />;
  }

  if (isError) {
    return (
      <main className="space-y-4 p-6">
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

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">
            Schedule and manage clinic appointments.
          </p>
        </div>

        <Link
          href="/dashboard/appointments/new"
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + New Appointment
        </Link>
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-2 lg:grid-cols-4">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            resetPage();
          }}
          placeholder="Search patient name, phone or MRN..."
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            resetPage();
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          {Object.values(AppointmentStatus).map((item) => (
            <option key={item} value={item}>
              {item.replace("_", " ")}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            resetPage();
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        {isReceptionist && (
          <select
            value={doctorId}
            onChange={(event) => {
              setDoctorId(event.target.value);
              resetPage();
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All doctors</option>
            {doctors?.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.fullName}
              </option>
            ))}
          </select>
        )}
      </div>

      {isFetching && (
        <p className="text-xs text-slate-500">Updating appointments...</p>
      )}

      <AppointmentTable appointments={data.data} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Total appointments: {data.meta.total}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!data.meta.hasPrevPage}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-slate-600">
            Page {data.meta.page} of {data.meta.totalPages}
          </span>

          <button
            type="button"
            disabled={!data.meta.hasNextPage}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </main>
  );
}
