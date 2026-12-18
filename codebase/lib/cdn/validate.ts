import { AppError } from "@/lib/errors/app-error"

import { CDN_MAX_FILE_BYTES, CDN_MAX_FILES } from "./constants"

export function validateUploadFiles(
  files: File[],
  maxFileBytes: number = CDN_MAX_FILE_BYTES
) {
  if (files.length === 0) {
    throw new AppError("VALIDATION_ERROR", "At least one file is required", 400)
  }

  if (files.length > CDN_MAX_FILES) {
    throw new AppError(
      "VALIDATION_ERROR",
      `Maximum ${CDN_MAX_FILES} files per upload`,
      400
    )
  }

  for (const file of files) {
    if (file.size > maxFileBytes) {
      const limitMb = Math.round(maxFileBytes / (1024 * 1024))
      throw new AppError(
        "VALIDATION_ERROR",
        `"${file.name}" exceeds the ${limitMb} MB limit`,
        400,
        { fileName: file.name, maxBytes: maxFileBytes }
      )
    }
  }
}
