"use client"

import { useRef } from "react"
import {
  FileIcon,
  UploadSimpleIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { CdnUploadedFile } from "@/lib/cdn/types"
import { CDN_MAX_FILES, CDN_MAX_FILE_BYTES } from "@/lib/cdn/constants"
import { validateUploadFiles } from "@/lib/cdn/validate"
import { useCdnUpload } from "@/hooks/use-cdn-upload"
import { showToast } from "@/components/feedback/show-toast"

type FileUploadBaseProps = {
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxFileBytes?: number
  validateFile?: (file: File) => void
  disabled?: boolean
  className?: string
  label?: string
  description?: string
  showPreview?: boolean
  onUpload?: (files: CdnUploadedFile[]) => void
  onError?: (error: Error) => void
}

type SingleUrlMode = FileUploadBaseProps & {
  mode?: "single-url"
  value?: string | null
  onChange: (url: string | null) => void
}

type MultiFileMode = FileUploadBaseProps & {
  mode: "multiple"
  value?: CdnUploadedFile[]
  onChange: (files: CdnUploadedFile[]) => void
}

type SingleFileMode = FileUploadBaseProps & {
  mode: "single-file"
  value?: CdnUploadedFile | null
  onChange: (file: CdnUploadedFile | null) => void
}

export type FileUploadProps = SingleUrlMode | MultiFileMode | SingleFileMode

export function FileUpload(props: FileUploadProps) {
  const {
    accept,
    multiple = false,
    maxFiles = CDN_MAX_FILES,
    maxFileBytes = CDN_MAX_FILE_BYTES,
    validateFile,
    disabled,
    className,
    label = "Upload file",
    description,
    showPreview = true,
    onUpload,
    onError,
  } = props

  const inputRef = useRef<HTMLInputElement>(null)
  const { uploadFiles, isUploading } = useCdnUpload({
    onSuccess: onUpload,
    onError: (error) => {
      onError?.(error)
      showToast.error(error.message)
    },
  })

  async function handleSelected(fileList: FileList | null) {
    if (!fileList?.length) return

    const files = Array.from(fileList).slice(0, maxFiles)

    try {
      for (const file of files) {
        validateFile?.(file)
        if (file.size > maxFileBytes) {
          throw new Error(
            `"${file.name}" exceeds the ${Math.round(maxFileBytes / (1024 * 1024))} MB limit`
          )
        }
      }
      validateUploadFiles(files, maxFileBytes)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid files"
      showToast.error(message)
      return
    }

    try {
      const uploaded = await uploadFiles(files)

      if (props.mode === "multiple") {
        props.onChange([...(props.value ?? []), ...uploaded].slice(0, maxFiles))
      } else if (props.mode === "single-file") {
        props.onChange(uploaded[0] ?? null)
      } else {
        props.onChange(uploaded[0]?.publicUrl ?? null)
      }

      showToast.success(
        uploaded.length === 1 ? "File uploaded" : `${uploaded.length} files uploaded`
      )
    } catch {
      // Error toast handled in hook
    } finally {
      if (inputRef.current) {
        inputRef.current.value = ""
      }
    }
  }

  const previewUrl =
    props.mode === "single-url"
      ? props.value
      : props.mode === "single-file"
        ? props.value?.publicUrl
        : null

  const isImagePreview = Boolean(
    previewUrl && (accept?.includes("image") || accept === undefined)
  )

  const fileCount =
    props.mode === "multiple" ? (props.value?.length ?? 0) : previewUrl ? 1 : 0

  function handleRemove() {
    if (props.mode === "multiple") {
      props.onChange([])
    } else if (props.mode === "single-file") {
      props.onChange(null)
    } else {
      props.onChange(null)
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label ? <p className="text-sm font-medium">{label}</p> : null}

      <div className="flex items-start gap-4">
        {showPreview ? (
          <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden border bg-muted/30">
            {isImagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl!} alt="" className="size-full object-cover" />
            ) : previewUrl ? (
              <FileIcon className="size-8 text-muted-foreground" />
            ) : fileCount > 0 && props.mode === "multiple" ? (
              <span className="text-2xl font-semibold tabular-nums">{fileCount}</span>
            ) : (
              <FileIcon className="size-8 text-muted-foreground" />
            )}
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            className="hidden"
            disabled={disabled || isUploading}
            onChange={(event) => void handleSelected(event.target.files)}
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isUploading}
            onClick={() => inputRef.current?.click()}
          >
            <UploadSimpleIcon className="size-4" />
            {isUploading ? "Uploading…" : multiple ? "Upload files" : "Upload file"}
          </Button>

          {fileCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || isUploading}
              onClick={handleRemove}
            >
              <XIcon className="size-4" />
              Remove
            </Button>
          ) : null}

          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}

          {props.mode === "multiple" && props.value && props.value.length > 0 ? (
            <ul className="space-y-1 text-xs text-muted-foreground">
              {props.value.map((file) => (
                <li key={file.id} className="truncate">
                  {file.name}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  )
}
