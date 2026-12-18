"use client"

import { useRef } from "react"
import { PlusIcon, TrashIcon, UploadSimpleIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  IMAGE_MAX_FILE_BYTES,
  IMAGE_UPLOAD_GUIDELINES,
  validateImageUploadFile,
} from "@/lib/cdn/image-upload"
import { MAX_ASSET_IMAGES } from "@/lib/assets/images"
import { cn } from "@/lib/utils"
import { useCdnUpload } from "@/hooks/use-cdn-upload"
import { showToast } from "@/components/feedback/show-toast"

type AssetImagesFieldProps = {
  value: string[]
  onChange: (urls: string[]) => void
  onUploadingChange?: (isUploading: boolean) => void
  label?: string
  className?: string
  disabled?: boolean
}

export function AssetImagesField({
  value,
  onChange,
  onUploadingChange,
  label = "Asset photos",
  className,
  disabled,
}: AssetImagesFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { uploadFiles, isUploading } = useCdnUpload()

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return

    const remaining = MAX_ASSET_IMAGES - value.length
    if (remaining <= 0) {
      showToast.error(`Maximum ${MAX_ASSET_IMAGES} photos per asset`)
      return
    }

    const files = Array.from(fileList).slice(0, remaining)

    try {
      for (const file of files) {
        validateImageUploadFile(file)
        if (file.size > IMAGE_MAX_FILE_BYTES) {
          throw new Error(`"${file.name}" exceeds the 5 MB limit`)
        }
      }
    } catch (error) {
      showToast.error(error instanceof Error ? error.message : "Invalid file")
      return
    }

    try {
      onUploadingChange?.(true)
      const uploaded = await uploadFiles(files)
      onChange([...value, ...uploaded.map((file) => file.publicUrl)])
      showToast.success(
        uploaded.length === 1 ? "Photo uploaded" : `${uploaded.length} photos uploaded`
      )
    } catch {
      // toast handled in hook
    } finally {
      onUploadingChange?.(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{label}</p>
        <span className="text-xs text-muted-foreground">
          {value.length}/{MAX_ASSET_IMAGES}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {value.map((url, index) => (
          <div key={`${url}-${index}`} className="relative size-20 overflow-hidden border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="size-full object-cover" />
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              className="absolute top-1 right-1 size-6 bg-background/90"
              disabled={disabled || isUploading}
              onClick={() => removeAt(index)}
            >
              <TrashIcon className="size-3" />
            </Button>
          </div>
        ))}

        {value.length < MAX_ASSET_IMAGES ? (
          <button
            type="button"
            disabled={disabled || isUploading}
            className="flex size-20 flex-col items-center justify-center gap-1 border border-dashed bg-muted/20 text-xs text-muted-foreground hover:bg-muted/40 disabled:opacity-50"
            onClick={() => inputRef.current?.click()}
          >
            <PlusIcon className="size-4" />
            Add photo
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        className="hidden"
        disabled={disabled || isUploading}
        onChange={(event) => void handleFiles(event.target.files)}
      />

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || isUploading || value.length >= MAX_ASSET_IMAGES}
        onClick={() => inputRef.current?.click()}
      >
        <UploadSimpleIcon className="size-4" />
        {isUploading ? "Uploading…" : "Upload photos"}
      </Button>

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
