"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/hooks/useAuth";
import { LoadingState } from "@/components/ui/LoadingState";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { Button } from "@/components/ui/Button";

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const {
    isAuthenticated,
    isLoading,
    sessionError,
    retrySession,
    discardSession,
  } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !sessionError) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, sessionError, router]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (sessionError && !isAuthenticated) {
    return (
      <main className="mx-auto max-w-lg space-y-4 px-4 py-12">
        <ApiErrorAlert error={sessionError} title="Unable to load your session" />

        <div className="flex gap-3">
          <Button onClick={() => void retrySession()}>Retry</Button>
          <Button variant="outline" onClick={discardSession}>
            Sign in again
          </Button>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
