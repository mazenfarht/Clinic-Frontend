"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";
import { useServerFormErrors } from "@/hooks/useServerFormErrors";
import { passwordsMatch, validatePassword } from "@/validators/password";
import type { ChangePasswordPayload } from "@/types/auth.types";

const emptyForm: ChangePasswordPayload = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const fields: { name: keyof ChangePasswordPayload; label: string }[] = [
  { name: "currentPassword", label: "Current Password" },
  { name: "newPassword", label: "New Password" },
  { name: "confirmPassword", label: "Confirm New Password" },
];

export default function AccountPage() {
  const { changePassword, logout } = useAuth();

  const [form, setForm] = useState<ChangePasswordPayload>(emptyForm);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const {
    fieldErrors,
    setFieldErrors,
    setErrorsFromApiError,
    getFieldError,
    clearFieldError,
    clearAllErrors,
  } = useServerFormErrors();

  // Server errors for fields this form does not show are listed at the top.
  const otherErrors = Object.entries(fieldErrors).filter(
    ([name]) => !fields.some((field) => field.name === name)
  );

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};

    if (!form.currentPassword) {
      errors.currentPassword = "Current password is required";
    }

    const newPasswordError = validatePassword(form.newPassword);

    if (newPasswordError) {
      errors.newPassword = newPasswordError;
    }

    if (!passwordsMatch(form.newPassword, form.confirmPassword)) {
      errors.confirmPassword = "Passwords do not match";
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");
    clearAllErrors();

    const errors = validate();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSaving(true);

    try {
      await changePassword(form);
      setForm(emptyForm);
      setSuccessMessage(
        "Password changed. Your other sessions have been signed out."
      );
    } catch (error) {
      setFormError(setErrorsFromApiError(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogoutAll() {
    setLogoutError("");
    setIsLoggingOut(true);

    try {
      // On success the session ends and the dashboard redirects to login.
      await logout(true);
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to log out of all devices."
      );
      setIsConfirmOpen(false);
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your password and sessions.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">
          Change Password
        </h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {formError}

              {otherErrors.length > 0 && (
                <ul className="mt-2 list-inside list-disc">
                  {otherErrors.map(([name, message]) => (
                    <li key={name}>{message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
            >
              {successMessage}
            </div>
          )}

          {fields.map(({ name, label }) => (
            <Input
              key={name}
              type="password"
              name={name}
              label={label}
              required
              autoComplete={
                name === "currentPassword" ? "current-password" : "new-password"
              }
              value={form[name]}
              error={getFieldError(name)}
              hint={
                name === "newPassword"
                  ? "At least 8 characters with an uppercase letter, a lowercase letter, a number and a special character."
                  : undefined
              }
              onChange={(event) => {
                setForm((previous) => ({
                  ...previous,
                  [name]: event.target.value,
                }));
                clearFieldError(name);
                setSuccessMessage("");
              }}
            />
          ))}

          <div className="flex justify-end">
            <Button type="submit" loading={isSaving} loadingText="Saving...">
              Change Password
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Sessions</h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign out of every device, including this one.
        </p>

        {logoutError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {logoutError}
          </div>
        )}

        <Button
          variant="danger"
          className="mt-4"
          onClick={() => setIsConfirmOpen(true)}
        >
          Log out of all devices
        </Button>
      </section>

      <ConfirmDialog
        open={isConfirmOpen}
        onClose={() => {
          if (!isLoggingOut) setIsConfirmOpen(false);
        }}
        onConfirm={() => void handleLogoutAll()}
        title="Log out of all devices?"
        message="You will need to sign in again on every device, including this one."
        confirmText="Log out everywhere"
        loading={isLoggingOut}
      />
    </div>
  );
}
