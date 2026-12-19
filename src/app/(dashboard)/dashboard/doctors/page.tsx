"use client";

import { useState } from "react";

import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { Modal } from "@/components/ui/Modal";
import { DoctorProfileForm } from "@/features/doctors/components/DoctorProfileForm";
import {
  useDoctors,
  useUpdateDoctor,
} from "@/features/doctors/hooks/useDoctors";
import type { UpdateDoctorInput } from "@/features/doctors/types/doctors.types";
import { useAuth } from "@/hooks/useAuth";
import { Role } from "@/types/enums";

export default function DoctorsPage() {
  const { user } = useAuth();
  const { data: doctors, isPending, isError, error, refetch } = useDoctors();
  const updateDoctor = useUpdateDoctor();

  const [isEditing, setIsEditing] = useState(false);
  const [notice, setNotice] = useState("");

  const isDoctor = user?.role === Role.DOCTOR;

  // The API has no "my profile" endpoint. A doctor's profile id differs from
  // the login id, and the profile links back to it through `user.id`.
  const ownDoctor = isDoctor
    ? doctors?.find((doctor) => doctor.user.id === user?.id)
    : undefined;

  async function handleSave(payload: UpdateDoctorInput) {
    if (!ownDoctor) return;

    await updateDoctor.mutateAsync({ id: ownDoctor.id, payload });

    setIsEditing(false);
    setNotice("Your profile has been updated.");
  }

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

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      {isDoctor && !ownDoctor && (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
        >
          No doctor profile is linked to your account. Ask the clinic admin to
          create one.
        </div>
      )}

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
                  {isDoctor && (
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {doctors.map((doctor) => {
                  const isOwn = doctor.id === ownDoctor?.id;

                  return (
                    <tr key={doctor.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {doctor.user.fullName}
                        {isOwn && (
                          <span className="ms-2 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                            You
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {doctor.specialty || "Not specified"}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {doctor.appointmentDuration
                          ? `${doctor.appointmentDuration} min`
                          : "Clinic default"}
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
                      {isDoctor && (
                        <td className="px-5 py-4 text-right">
                          {isOwn && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setNotice("");
                                setIsEditing(true);
                              }}
                            >
                              Edit my profile
                            </Button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-slate-500">
            No doctors found.
          </div>
        )}
      </div>

      {ownDoctor && (
        <Modal
          open={isEditing}
          onClose={() => setIsEditing(false)}
          title="Edit my profile"
          description="Changes apply to your own schedule and online booking."
          size="lg"
          closeOnOverlayClick={false}
        >
          <DoctorProfileForm
            doctor={ownDoctor}
            onSubmit={handleSave}
            onCancel={() => setIsEditing(false)}
          />
        </Modal>
      )}
    </main>
  );
}
