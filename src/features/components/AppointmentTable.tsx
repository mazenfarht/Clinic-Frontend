import Link from "next/link";

import AppointmentActions from "./AppointmentActions";
import AppointmentStatusBadge from "./AppointmentStatusBadge";

import type { Appointment } from "../appointments/types/appointments.types";

interface AppointmentTableProps {
  appointments: Appointment[];
}

export default function AppointmentTable({
  appointments,
}: AppointmentTableProps) {
  if (appointments.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        No appointments found.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-5 py-4">Patient</th>
              <th className="px-5 py-4">Doctor</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Time</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {appointments.map((appointment) => (
              <tr key={appointment.id} className="align-top hover:bg-slate-50">
                <td className="px-5 py-4">
                  <p className="font-medium text-slate-900">
                    {appointment.patient.fullName}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {appointment.patient.mrn}
                  </p>
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {appointment.doctor?.user.fullName ?? "—"}
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {appointment.appointmentDate.slice(0, 10)}
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {appointment.appointmentTime.slice(11, 16)}
                </td>

                <td className="px-5 py-4">
                  <AppointmentStatusBadge status={appointment.status} />
                </td>

                <td className="min-w-52 px-5 py-4">
                  <div className="space-y-3">
                    <Link
                      href={`/dashboard/appointments/${appointment.id}`}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      View Details
                    </Link>

                    <AppointmentActions appointment={appointment} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
