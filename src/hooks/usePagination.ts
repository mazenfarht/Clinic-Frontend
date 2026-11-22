"use client";

import { useCallback, useState } from "react";

import { PAGINATION } from "@/config/constants";

interface UsePaginationOptions {
  initialPage?: number;
  initialLimit?: number;
}

export function usePagination({
  initialPage = PAGINATION.DEFAULT_PAGE,
  initialLimit = PAGINATION.DEFAULT_LIMIT,
}: UsePaginationOptions = {}) {
  const [page, setPageState] = useState(initialPage);
  const [limit, setLimitState] = useState(initialLimit);

  const setPage = useCallback((newPage: number) => {
    setPageState(Math.max(1, newPage));
  }, []);

  const setLimit = useCallback((newLimit: number) => {
    const safeLimit = Math.min(PAGINATION.MAX_LIMIT, Math.max(1, newLimit));

    setLimitState(safeLimit);
    setPageState(1);
  }, []);

  const reset = useCallback(() => {
    setPageState(1);
    setLimitState(initialLimit);
  }, [initialLimit]);

  return {
    page,
    limit,
    setPage,
    setLimit,
    reset,
  };
}
