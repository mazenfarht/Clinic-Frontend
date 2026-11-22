"use client";

import { useQuery } from "@tanstack/react-query";

import { getHealth } from "@/lib/api/health.api";
import { queryKeys } from "@/lib/query/queryKeys";

export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: getHealth,
    staleTime: 30 * 1000,
    retry: 1,
  });
}
