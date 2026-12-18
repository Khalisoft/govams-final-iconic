import type { ApiFailure, ApiSuccess, PaginatedMeta } from "./types"

export function apiSuccess<T>(data: T, meta?: PaginatedMeta): ApiSuccess<T> {
  return meta ? { success: true, data, meta } : { success: true, data }
}

export function apiFailure(
  code: string,
  message: string,
  details?: Record<string, unknown>
): ApiFailure {
  return {
    success: false,
    error: details ? { code, message, details } : { code, message },
  }
}

export function buildPaginatedMeta(
  page: number,
  pageSize: number,
  total: number
): PaginatedMeta {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  }
}
