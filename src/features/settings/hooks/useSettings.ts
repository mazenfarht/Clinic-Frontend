import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/http/apiError";
import { queryKeys } from "@/lib/query/queryKeys";
import { settingsApi } from "../api/settings.api";
import type { UpdateClinicSettingsInput } from "../types/settings.types";

export function useClinicSettings() {
  return useQuery({
    queryKey: queryKeys.settings.clinic(),
    queryFn: settingsApi.get,
    // A 4xx such as 403 will not change on a retry.
    retry: (failureCount, error) => {
      const isClientError =
        error instanceof ApiError && error.status >= 400 && error.status < 500;

      return !isClientError && failureCount < 1;
    },
  });
}

export function useUpdateClinicSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateClinicSettingsInput) =>
      settingsApi.update(payload),

    // The response carries the full, updated settings.
    onSuccess: (settings) => {
      queryClient.setQueryData(queryKeys.settings.clinic(), settings);
    },
  });
}
