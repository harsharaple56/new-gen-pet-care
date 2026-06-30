/** Standard success envelope returned by every backend endpoint. */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta & Record<string, unknown>;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Normalised error surfaced by the axios interceptor. */
export interface ApiError {
  message: string;
  statusCode?: number;
  details?: unknown;
}
