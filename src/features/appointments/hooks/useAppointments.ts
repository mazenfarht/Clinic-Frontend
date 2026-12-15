import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query/queryKeys";

import { appointmentsApi } from "../api/appointments.api";

import type {
  AppointmentAction,
  AppointmentsQueryParams,
  CreateAppointmentInput,
  UpdateAppointmentInput,
} from "../types/appointments.types";

export function useAppointments(params: AppointmentsQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.appointments.list(params),
    queryFn: () => appointmentsApi.getAll(params),
  });
}

export function useAppointment(id: string) {
  return useQuery({
    queryKey: queryKeys.appointments.detail(id),
    queryFn: () => appointmentsApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAppointmentInput) =>
      appointmentsApi.create(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.appointments.all,
      });
    },
  });
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAppointmentInput;
    }) => appointmentsApi.update(id, payload),

    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.appointments.all,
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.appointments.detail(variables.id),
        }),
      ]);
    },
  });
}

export function useAppointmentAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: AppointmentAction }) =>
      appointmentsApi.performAction(id, action),

    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.appointments.all,
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.appointments.detail(variables.id),
        }),
      ]);
    },
  });
}
