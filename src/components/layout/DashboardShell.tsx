"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { canAccess, type AccessRule } from "@/components/auth/RoleGuard";
import { useAuth } from "@/hooks/useAuth";
import { Role } from "@/types/enums";

// List a link only once its page exists. Add `roles` or `clinicAdminOnly` to
// limit who sees it, and wrap the page itself in RoleGuard with the same rule.
const navigation: (AccessRule & { label: string; href: string })[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
  },
  {
    label: "Doctors",
    href: "/dashboard/doctors",
  },
  {
    label: "Patients",
    href: "/dashboard/patients",
  },
  {
    label: "Appointments",
    href: "/dashboard/appointments",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    roles: [Role.DOCTOR],
  },
  {
    label: "Account",
    href: "/dashboard/account",
  },
];

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    const confirmed = window.confirm("Are you sure you want to logout?");

    if (!confirmed) return;

    try {
      await logout();
    } catch {
      // The local session is cleared even when the server call fails.
    }

    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="w-full border-b border-slate-200 bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="border-b border-slate-200 px-6 py-5">
          <Link href="/dashboard" className="text-xl font-bold text-primary">
            ClinicQ
          </Link>

          <p className="mt-1 text-xs text-slate-500">
            Clinic Management System
          </p>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
          {navigation.filter((item) => canAccess(user, item)).map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-primary"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 md:mt-6">
          <p className="truncate text-sm font-semibold text-slate-800">
            {user?.fullName}
          </p>

          <p className="mt-1 text-xs text-slate-500">{user?.role}</p>

          {user?.isClinicAdmin && (
            <span className="mt-2 inline-block rounded-full bg-teal-50 px-2 py-1 text-xs font-medium text-teal-700">
              Clinic Admin
            </span>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <p className="text-sm font-medium text-slate-800">
              Clinic Workspace
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Welcome back, {user?.fullName}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-primary">
            {user?.fullName?.charAt(0).toUpperCase() ?? "U"}
          </div>
        </header>

        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
