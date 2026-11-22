export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedApiSuccess<T> {
  success: true;
  message: string;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiValidationError {
  field: string;
  message: string;
}

export interface ApiFailure {
  success: false;
  message: string;
  errors?: ApiValidationError[];
  stack?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type PaginatedApiResponse<T> = PaginatedApiSuccess<T> | ApiFailure;

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface ApiQueryParams extends PaginationParams {
  search?: string;
}

export interface ApiHealthData {
  status: "healthy" | string;
  timestamp: string;
  uptime: number;
  environment: string;
}

export interface ApiHealthResponse extends ApiSuccess<ApiHealthData> {}
