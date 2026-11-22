import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { doctorsApi } from "../api/doctors.api";
import { queryKeys } from "@/lib/query/queryKeys";
import type { UpdateDoctorInput } from "../types/doctors.types";

export function useDoctors() {
  return useQuery({
    queryKey: queryKeys.doctors.list(),
    queryFn: doctorsApi.getAll,
  });
}

export function useUpdateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateDoctorInput }) =>
      doctorsApi.update(id, payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.doctors.all,
      });
    },
  });
}
