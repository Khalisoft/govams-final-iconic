import { AppError } from "@/lib/errors/app-error"
import { env } from "@/lib/env"
import { generateId } from "@/lib/id"

import { CDN_UPLOAD_FIELD } from "./constants"
import type {
  CdnErrorBody,
  CdnFileListParams,
  CdnFileMetadata,
  CdnUploadResponse,
  CdnUploadedFile,
} from "./types"
import { validateUploadFiles } from "./validate"

export type { CdnUploadedFile, CdnUploadResponse, CdnFileMetadata } from "./types"
export { CDN_MAX_FILES, CDN_MAX_FILE_BYTES } from "./constants"
export { validateUploadFiles } from "./validate"

const MAX_RETRIES = 3
const BASE_DELAY_MS = 500

/** Origin only — strips a trailing `/api/v1` if present in env. */
function getCdnOrigin() {
  const raw = env.CDN_LINNG_API_URL ?? "https://cdn.lin.ng"
  return raw.replace(/\/api\/v1\/?$/, "").replace(/\/$/, "")
}

function buildCdnUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  return `${getCdnOrigin()}${normalizedPath}`
}

function getApiKey() {
  const apiKey = env.CDN_LINNG_API_KEY
  if (!apiKey) {
    throw new AppError(
      "CDN_NOT_CONFIGURED",
      "CDN_LINNG_API_KEY is not configured. Add it to your environment variables.",
      503
    )
  }
  return apiKey
}

export function resolvePublicUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path
  }
  const base =
    env.CDN_LINNG_PUBLIC_BASE ??
    env.NEXT_PUBLIC_CDN_BASE ??
    getCdnOrigin()
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function retryDelay(attempt: number) {
  const exponential = BASE_DELAY_MS * 2 ** attempt
  const jitter = Math.random() * 250
  return Math.min(exponential + jitter, 10_000)
}

async function parseCdnError(response: Response): Promise<AppError> {
  let body: CdnErrorBody | null = null
  try {
    body = (await response.json()) as CdnErrorBody
  } catch {
    body = null
  }

  const message =
    body?.message ?? (await response.text().catch(() => "CDN request failed"))

  return new AppError(
    body?.code ?? "CDN_ERROR",
    message || "CDN request failed",
    response.status,
    body?.requestId ? { requestId: body.requestId } : undefined
  )
}

async function cdnFetch(
  path: string,
  init: RequestInit,
  retryable = false
): Promise<Response> {
  const url = buildCdnUrl(path)

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const response = await fetch(url, init)

    if (response.ok) {
      return response
    }

    const shouldRetry =
      retryable &&
      attempt < MAX_RETRIES &&
      (response.status === 429 || response.status >= 500)

    if (!shouldRetry) {
      throw await parseCdnError(response)
    }

    await sleep(retryDelay(attempt))
  }

  throw new AppError("CDN_ERROR", "CDN request failed after retries", 502)
}

function normalizeUploaded(files: CdnUploadedFile[]) {
  return files.map((file) => ({
    ...file,
    publicUrl: resolvePublicUrl(file.publicUrl),
  }))
}

export async function uploadToLinCdn(
  files: File[],
  options?: { idempotencyKey?: string }
): Promise<CdnUploadResponse> {
  validateUploadFiles(files)

  const formData = new FormData()
  for (const file of files) {
    formData.append(CDN_UPLOAD_FIELD, file)
  }

  const idempotencyKey = options?.idempotencyKey ?? generateId()

  const response = await cdnFetch(
    "/api/v1/files/upload",
    {
      method: "POST",
      headers: {
        "x-api-key": getApiKey(),
        "Idempotency-Key": idempotencyKey,
      },
      body: formData,
    },
    true
  )

  const body = (await response.json()) as CdnUploadResponse
  const uploaded = normalizeUploaded(body.uploaded ?? [])

  if (uploaded.length === 0) {
    throw new AppError("CDN_ERROR", "CDN upload returned no files", 502)
  }

  return { uploaded }
}

/** Convenience wrapper for a single file upload. */
export async function uploadOneToLinCdn(
  file: File,
  options?: { idempotencyKey?: string }
) {
  const { uploaded } = await uploadToLinCdn([file], options)
  return uploaded[0]
}

export async function listLinCdnFiles(params: CdnFileListParams = {}) {
  const search = new URLSearchParams()
  if (params.page) search.set("page", String(params.page))
  if (params.limit) search.set("limit", String(params.limit))
  if (params.q) search.set("q", params.q)

  const query = search.toString()
  const response = await cdnFetch(
    `/api/v1/files${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: { "x-api-key": getApiKey() },
    },
    true
  )

  const body = (await response.json()) as {
    rows?: CdnFileMetadata[]
    data?: CdnFileMetadata[]
    files?: CdnFileMetadata[]
    items?: CdnFileMetadata[]
    meta?: { page?: number; limit?: number; total?: number }
  }

  const rows = body.rows ?? body.data ?? body.files ?? body.items ?? []
  return {
    files: rows.map((file) => ({
      ...file,
      publicUrl: resolvePublicUrl(file.publicUrl),
    })),
    meta: body.meta,
  }
}

export async function getLinCdnFile(fileId: string) {
  const response = await cdnFetch(`/api/v1/files/${fileId}`, {
    method: "GET",
    headers: { "x-api-key": getApiKey() },
  })

  const body = (await response.json()) as CdnFileMetadata
  return {
    ...body,
    publicUrl: resolvePublicUrl(body.publicUrl),
  }
}
