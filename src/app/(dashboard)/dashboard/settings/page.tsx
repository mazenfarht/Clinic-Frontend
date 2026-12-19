"use client";

import { useState } from "react";

import { RoleGuard, canAccess } from "@/components/auth/RoleGuard";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { ClinicSettingsForm } from "@/features/settings/components/ClinicSettingsForm";
import { ClinicSettingsView } from "@/features/settings/components/ClinicSettingsView";
import {
  useClinicSettings,
  useUpdateClinicSettings,
} from "@/features/settings/hooks/useSettings";
import type { UpdateClinicSettingsInput } from "@/features/settings/types/settings.types";
import { useAuth } from "@/hooks/useAuth";
import { toApiError } from "@/lib/http/apiError";
import { Role } from "@/types/enums";

export default function SettingsPage() {
  // Receptionists never reach the content, so no request is sent for them.
  return (
    <RoleGuard roles={[Role.DOCTOR]}>
      <SettingsContent />
    </RoleGuard>
  );
}

function SettingsContent() {
  const { user, refreshUser } = useAuth();
  const { data: settings, isPending, isError, error, refetch } =
    useClinicSettings();
  const updateSettings = useUpdateClinicSettings();

  const [isEditing, setIsEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [accessError, setAccessError] = useState("");

  const canEdit = canAccess(user, {
    roles: [Role.DOCTOR],
    clinicAdminOnly: true,
  });

  async function handleSave(payload: UpdateClinicSettingsInput) {
    try {
      await updateSettings.mutateAsync(payload);

      setIsEditing(false);
      setAccessError("");
      setNotice("Clinic settings saved.");
    } catch (saveError) {
      const apiError = toApiError(saveError);

      if (apiError.status !== 403) {
        throw apiError;
      }

      // The server says this account may not change settings, for example
      // because the admin flag was removed. Show why and reload the account
      // so the page stops offering the edit action.
      setIsEditing(false);
      setNotice("");
      setAccessError(apiError.message);
      void refreshUser().catch(() => undefined);
    }
  }

  if (isPending) return <LoadingState />;

  if (isError) {
    return (
      <div className="space-y-4">
        <ApiErrorAlert error={error} />
        <Button onClick={() => void refetch()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clinic settings</h1>
          <p className="mt-1 text-sm text-slate-500">
            {canEdit
              ? "Your clinic's details and schedule"
              : "Read only. Only a clinic admin can change these settings."}
          </p>
        </div>

        {canEdit && !isEditing && (
          <Button
            onClick={() => {
              setNotice("");
              setAccessError("");
              setIsEditing(true);
            }}
          >
            Edit settings
          </Button>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      {accessError && (
        <ApiErrorAlert
          error={new Error(accessError)}
          title="You can't change clinic settings"
          onClose={() => setAccessError("")}
        />
      )}

      {canEdit && isEditing ? (
        <ClinicSettingsForm
          settings={settings}
          onSubmit={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <ClinicSettingsView settings={settings} />
      )}
    </div>
  );
}
