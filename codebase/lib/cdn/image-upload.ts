import { AppError } from "@/lib/errors/app-error"

/** GovAMS image upload policy (stricter than CDN max of 25MB). */
export const IMAGE_MAX_FILE_BYTES = 5 * 1024 * 1024

export const IMAGE_ACCEPTED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const

export const IMAGE_UPLOAD_GUIDELINES = [
  "Use clear, well-lit photos showing the asset label or serial where possible.",
  "Accepted formats: PNG, JPEG, WebP, or GIF.",
  "Maximum file size: 5 MB per image.",
  "Avoid screenshots with sensitive personal data in frame.",
  "One primary photo per asset record is recommended.",
] as const

export function validateImageUploadFile(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new AppError("VALIDATION_ERROR", "Only image files are allowed", 400)
  }

  if (
    !IMAGE_ACCEPTED_MIME_TYPES.includes(
      file.type as (typeof IMAGE_ACCEPTED_MIME_TYPES)[number]
    )
  ) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Use PNG, JPEG, WebP, or GIF format",
      400
    )
  }

  if (file.size > IMAGE_MAX_FILE_BYTES) {
    throw new AppError(
      "VALIDATION_ERROR",
      `"${file.name}" exceeds the 5 MB image limit`,
      400,
      { fileName: file.name, maxBytes: IMAGE_MAX_FILE_BYTES }
    )
  }
}
