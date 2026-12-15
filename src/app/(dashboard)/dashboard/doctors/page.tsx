"use client";

import { useDoctors } from "@/features/doctors/hooks/useDoctors";
import { LoadingState } from "@/components/ui/LoadingState";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";

export default function DoctorsPage() {
  const { data: doctors, isPending, isError, error, refetch } = useDoctors();

  if (isPending) return <LoadingState />;

  if (isError) {
    return (
      <main className="p-6">
        <ApiErrorAlert error={error} />
        <button
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Retry
        </button>
      </main>
    );
  }

  return (
    <main className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Doctors</h1>
        <p className="mt-1 text-sm text-slate-500">
          Doctors registered in your clinic
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {doctors?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Doctor</th>
                  <th className="px-5 py-4 font-semibold">Specialty</th>
                  <th className="px-5 py-4 font-semibold">
                    Appointment Duration
                  </th>
                  <th className="px-5 py-4 font-semibold">Online Booking</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {doctors.map((doctor) => (
                  <tr key={doctor.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-900">
                      {doctor.user.fullName}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {doctor.specialty || "Not specified"}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {doctor.appointmentDuration
                        ? `${doctor.appointmentDuration} min`
                        : "Not specified"}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          doctor.isBookable
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {doctor.isBookable ? "Enabled" : "Disabled"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-slate-500">
            No doctors found.
          </div>
        )}
      </div>
    </main>
  );
}
