import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { generateId } from "@/lib/id"

import { CDN_MAX_FILE_BYTES, CDN_MAX_FILES } from "./constants"
import type { CdnFileListParams, CdnFileMetadata, CdnUploadedFile } from "./types"
import { validateUploadFiles } from "./validate"

export type UploadToCdnOptions = {
  idempotencyKey?: string
  signal?: AbortSignal
}

export type CdnUploadResult = {
  uploaded: CdnUploadedFile[]
}

/**
 * Upload one or more files to Lin CDN via the GovAMS upload proxy.
 * Validates client-side limits (20 files, 25MB each) before sending.
 */
export async function uploadFilesToCdn(
  files: File[],
  options?: UploadToCdnOptions
): Promise<CdnUploadedFile[]> {
  validateUploadFiles(files)

  const formData = new FormData()
  for (const file of files) {
    formData.append("files", file)
  }

  const headers: Record<string, string> = {
    "Idempotency-Key": options?.idempotencyKey ?? generateId(),
  }

  const { data } = await apiRequest<CdnUploadResult>("post", endpoints.uploads.list, {
    body: formData,
    headers,
    signal: options?.signal,
  })

  return data.uploaded
}

/** Upload a single file and return its metadata. */
export async function uploadFileToCdn(
  file: File,
  options?: UploadToCdnOptions
) {
  const uploaded = await uploadFilesToCdn([file], options)
  return uploaded[0]
}

/** Fetch paginated file metadata from Lin CDN. */
export async function listCdnFiles(params?: CdnFileListParams) {
  const search = new URLSearchParams()
  if (params?.page) search.set("page", String(params.page))
  if (params?.limit) search.set("limit", String(params.limit))
  if (params?.q) search.set("q", params.q)

  const query = search.toString()
  const url = query ? `${endpoints.uploads.list}?${query}` : endpoints.uploads.list

  const { data, meta } = await apiRequest<{
    files: CdnFileMetadata[]
  }>("get", url)

  return { files: data.files, meta }
}

/** Fetch metadata for a single uploaded file. */
export async function getCdnFile(fileId: string) {
  const { data } = await apiRequest<CdnFileMetadata>(
    "get",
    endpoints.uploads.detail(fileId)
  )
  return data
}

export { CDN_MAX_FILES, CDN_MAX_FILE_BYTES, validateUploadFiles }
export type { CdnUploadedFile, CdnFileMetadata }
