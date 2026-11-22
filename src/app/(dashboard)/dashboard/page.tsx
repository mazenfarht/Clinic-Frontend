"use client";

import { useAuth } from "@/hooks/useAuth";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>

        <p className="mt-2 text-sm text-slate-500">
          Welcome to your clinic workspace.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">Signed in as</p>

        <h2 className="mt-2 text-xl font-semibold text-slate-900">
          {user?.fullName}
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Role</p>
            <p className="mt-1 font-semibold text-slate-800">{user?.role}</p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Clinic Admin</p>
            <p className="mt-1 font-semibold text-slate-800">
              {user?.isClinicAdmin ? "Yes" : "No"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
