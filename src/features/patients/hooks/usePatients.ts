import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query/queryKeys";
import { patientsApi } from "../api/patients.api";

import type {
  CreatePatientInput,
  PatientsQueryParams,
  UpdatePatientInput,
} from "../types/patients.types";

export function usePatients(params: PatientsQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.patients.list(params),
    queryFn: () => patientsApi.getAll(params),
  });
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: queryKeys.patients.detail(id),
    queryFn: () => patientsApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePatientInput) => patientsApi.create(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.patients.all,
      });
    },
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdatePatientInput;
    }) => patientsApi.update(id, payload),

    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.patients.all,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.patients.detail(variables.id),
        }),
      ]);
    },
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientsApi.remove(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.patients.all,
      });
    },
  });
}

export function useRestorePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientsApi.restore(id),

    onSuccess: async (_data, id) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.patients.all,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.patients.detail(id),
        }),
      ]);
    },
  });
}
