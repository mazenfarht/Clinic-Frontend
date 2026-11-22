import axios from "axios";

export interface ApiValidationError {
  field: string;
  message: string;
}

interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  errors?: ApiValidationError[];
}

export class ApiError extends Error {
  status: number;
  errors: ApiValidationError[];
  isNetworkError: boolean;

  constructor({
    message,
    status = 0,
    errors = [],
    isNetworkError = false,
  }: {
    message: string;
    status?: number;
    errors?: ApiValidationError[];
    isNetworkError?: boolean;
  }) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.isNetworkError = isNetworkError;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const response = error.response;

    if (!response) {
      return new ApiError({
        message: "Unable to connect to the server. Please try again.",
        isNetworkError: true,
      });
    }

    return new ApiError({
      message:
        response.data?.message || error.message || "Something went wrong.",
      status: response.status,
      errors: response.data?.errors ?? [],
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      message: error.message,
    });
  }

  return new ApiError({
    message: "An unexpected error occurred.",
  });
}
