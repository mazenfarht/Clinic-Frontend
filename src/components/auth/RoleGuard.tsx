"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { useAuth } from "@/hooks/useAuth";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ClinicUser } from "@/types/auth.types";
import { Role } from "@/types/enums";

export interface AccessRule {
  /** Roles allowed in. Omit to allow every signed-in user. */
  roles?: Role[];
  /** Restrict to doctors who also have the clinic admin flag. */
  clinicAdminOnly?: boolean;
}

// This only shapes the UI. The server enforces permissions on every request.
export function canAccess(user: ClinicUser | null, rule: AccessRule): boolean {
  if (!user) return false;

  if (rule.roles && !rule.roles.includes(user.role)) return false;

  if (rule.clinicAdminOnly) {
    return user.role === Role.DOCTOR && user.isClinicAdmin;
  }

  return true;
}

interface RoleGuardProps extends AccessRule {
  children: ReactNode;
}

export function RoleGuard({ children, ...rule }: RoleGuardProps) {
  const { user } = useAuth();

  if (!canAccess(user, rule)) {
    return (
      <EmptyState
        title="You don't have access to this page"
        description="Your account is not allowed to open this section."
        action={
          <Link href="/dashboard" className="text-sm text-blue-600 underline">
            Back to Dashboard
          </Link>
        }
      />
    );
  }

  return <>{children}</>;
}
