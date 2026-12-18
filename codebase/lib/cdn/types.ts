export type CdnUploadedFile = {
  id: string
  name: string
  publicUrl: string
}

export type CdnUploadResponse = {
  uploaded: CdnUploadedFile[]
}

export type CdnErrorBody = {
  message: string
  code?: string
  requestId?: string
}

export type CdnFileListParams = {
  page?: number
  limit?: number
  q?: string
}

export type CdnFileMetadata = CdnUploadedFile & {
  size?: number
  mimeType?: string
  createdAt?: string
}
