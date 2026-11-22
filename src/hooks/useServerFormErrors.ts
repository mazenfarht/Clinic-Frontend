"use client";

import { useCallback, useState } from "react";
import { ApiError } from "@/lib/http/apiError";

interface ServerFieldError {
  field: string;
  message: string;
}

type FieldErrors = Record<string, string>;

function normalizeApiError(error: unknown): {
  message: string;
  errors: ServerFieldError[];
} {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      errors: error.errors ?? [],
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      errors: [],
    };
  }

  return {
    message: "An unexpected error occurred.",
    errors: [],
  };
}

export function useServerFormErrors() {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const setErrorsFromApiError = useCallback((error: unknown) => {
    const apiError = normalizeApiError(error);

    const errors: FieldErrors = {};

    apiError.errors.forEach((item) => {
      errors[item.field] = item.message;
    });

    setFieldErrors(errors);

    return apiError.message;
  }, []);

  const getFieldError = useCallback(
    (field: string) => fieldErrors[field],
    [fieldErrors]
  );

  const clearFieldError = useCallback((field: string) => {
    setFieldErrors((previous) => {
      const updated = { ...previous };
      delete updated[field];
      return updated;
    });
  }, []);

  const clearAllErrors = useCallback(() => {
    setFieldErrors({});
  }, []);

  return {
    fieldErrors,
    setFieldErrors,
    setErrorsFromApiError,
    getFieldError,
    clearFieldError,
    clearAllErrors,
  };
}
