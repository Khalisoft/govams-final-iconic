import ky, { type KyInstance, type Options } from "ky"

import { ApiClientError } from "./errors"
import type { ApiResponse, PaginatedMeta } from "./types"

export const apiClient: KyInstance = ky.create({
  prefix: "/api",
  credentials: "include",
  throwHttpErrors: false,
  timeout: 30_000,
})

export async function apiRequest<T>(
  method: "get" | "post" | "patch" | "delete",
  url: string,
  options?: Options
): Promise<{ data: T; meta?: PaginatedMeta }> {
  const response = await apiClient[method](url, options)
  const body = (await response.json()) as ApiResponse<T>

  if (!body.success) {
    throw new ApiClientError(
      body.error.code,
      body.error.message,
      response.status,
      body.error.details
    )
  }

  return { data: body.data, meta: body.meta }
}
