"use client"

import { useCallback, useRef, useState } from "react"

import {
  uploadFilesToCdn,
  type CdnUploadedFile,
  type UploadToCdnOptions,
} from "@/lib/cdn/client"
import { generateId } from "@/lib/id"

type UseCdnUploadOptions = {
  onSuccess?: (files: CdnUploadedFile[]) => void
  onError?: (error: Error) => void
}

export function useCdnUpload(options?: UseCdnUploadOptions) {
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [lastUploaded, setLastUploaded] = useState<CdnUploadedFile[]>([])
  const abortRef = useRef<AbortController | null>(null)

  const reset = useCallback(() => {
    setError(null)
    setLastUploaded([])
  }, [])

  const cancel = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setIsUploading(false)
  }, [])

  const uploadFiles = useCallback(
    async (files: File[], uploadOptions?: UploadToCdnOptions) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setIsUploading(true)
      setError(null)

      try {
        const uploaded = await uploadFilesToCdn(files, {
          idempotencyKey: uploadOptions?.idempotencyKey ?? generateId(),
          signal: controller.signal,
          ...uploadOptions,
        })
        setLastUploaded(uploaded)
        options?.onSuccess?.(uploaded)
        return uploaded
      } catch (cause) {
        const nextError =
          cause instanceof Error ? cause : new Error("Upload failed")
        if (nextError.name !== "AbortError") {
          setError(nextError)
          options?.onError?.(nextError)
        }
        throw nextError
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null
        }
        setIsUploading(false)
      }
    },
    [options]
  )

  const uploadFile = useCallback(
    (file: File, uploadOptions?: UploadToCdnOptions) =>
      uploadFiles([file], uploadOptions).then((files) => files[0]),
    [uploadFiles]
  )

  return {
    uploadFile,
    uploadFiles,
    isUploading,
    error,
    lastUploaded,
    reset,
    cancel,
  }
}
