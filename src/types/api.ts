/** Standard Server Action return type — discriminated union */
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; field?: string };

/** Standard API route response envelope */
export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string };

/** Pagination params for list queries */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

/** Paginated response */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
}
