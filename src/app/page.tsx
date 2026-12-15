"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/hooks/useAuth";

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, sessionError } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    // The dashboard guard offers a retry when the session could not be checked.
    router.replace(isAuthenticated || sessionError ? "/dashboard" : "/login");
  }, [isAuthenticated, isLoading, sessionError, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
    </div>
  );
}
