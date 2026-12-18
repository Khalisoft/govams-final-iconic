"use client"

import { FileUpload } from "@/components/ui/file-upload"
import {
  IMAGE_MAX_FILE_BYTES,
  IMAGE_UPLOAD_GUIDELINES,
  validateImageUploadFile,
} from "@/lib/cdn/image-upload"
import { cn } from "@/lib/utils"

type ImageUploadProps = {
  value?: string | null
  onChange: (url: string | null) => void
  label?: string
  className?: string
  disabled?: boolean
  onUpload?: (url: string) => void
}

/** Image-specific wrapper around the reusable Lin CDN `FileUpload`. */
export function ImageUpload({
  value,
  onChange,
  label = "Asset photo",
  className,
  disabled,
  onUpload,
}: ImageUploadProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <FileUpload
        mode="single-url"
        accept="image/png,image/jpeg,image/webp,image/gif"
        label={label}
        disabled={disabled}
        value={value}
        onChange={onChange}
        maxFileBytes={IMAGE_MAX_FILE_BYTES}
        validateFile={validateImageUploadFile}
        showPreview
        onUpload={(files) => {
          const url = files[0]?.publicUrl
          if (url) onUpload?.(url)
        }}
      />
      <div className="rounded-sm border bg-muted/20 px-3 py-2.5">
        <p className="text-xs font-medium text-foreground">Photo guidelines</p>
        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
          {IMAGE_UPLOAD_GUIDELINES.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="text-muted-foreground/70">·</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export { FileUpload } from "@/components/ui/file-upload"
export { useCdnUpload } from "@/hooks/use-cdn-upload"
export {
  uploadFileToCdn,
  uploadFilesToCdn,
  listCdnFiles,
  getCdnFile,
} from "@/lib/cdn/client"
