"use client";

import { useHealth } from "@/hooks/useHealth";

import { LoadingState } from "@/components/ui/LoadingState";
import { ApiErrorAlert } from "@/components/ui/ApiErrorAlert";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";

export default function HealthPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useHealth();

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <LoadingState text="Checking backend connection..." fullScreen />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Backend Health Check
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Checking the connection between the frontend and backend.
          </p>
        </div>

        {isError && (
          <div className="space-y-4">
            <ApiErrorAlert error={error} title="Backend connection failed" />

            <Button onClick={() => refetch()} loading={isFetching}>
              Retry Connection
            </Button>
          </div>
        )}

        {data && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Backend Status
              </h2>

              <StatusBadge status={data.status.toUpperCase()} />
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs text-slate-500">Environment</p>

                <p className="mt-1 font-medium text-slate-800">
                  {data.environment}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Uptime</p>

                <p className="mt-1 font-medium text-slate-800">
                  {data.uptime.toFixed(2)} seconds
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Last Health Check</p>

                <p className="mt-1 font-medium text-slate-800">
                  {new Date(data.timestamp).toLocaleString("en-GB")}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <Button
                onClick={() => refetch()}
                loading={isFetching}
                variant="outline"
                fullWidth
              >
                Refresh Health Check
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
