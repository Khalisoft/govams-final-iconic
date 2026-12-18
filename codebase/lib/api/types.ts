export type PaginatedMeta = {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export type ApiSuccess<T> = {
  success: true
  data: T
  meta?: PaginatedMeta
}

export type ApiFailure = {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure
