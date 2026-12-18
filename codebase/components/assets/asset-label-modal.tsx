"use client"

import { useMemo, useState } from "react"
import { DownloadSimpleIcon } from "@phosphor-icons/react"

import { GovAmsLogo } from "@/components/brand/govams-logo"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { showToast } from "@/components/feedback/show-toast"
import { cn } from "@/lib/utils"
import type { AssetWithRelationsDto } from "@/lib/validators/assets"

import {
  AssetLabelArtwork,
  clampDimension,
  DEFAULT_LABEL_DIMENSIONS,
  downloadAssetLabelPdf,
  HORIZONTAL_LABEL_DIMENSIONS,
  PORTRAIT_LABEL_DIMENSIONS,
  resolveLabelDimensions,
  type LabelDimensions,
} from "./asset-label-ticket"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"

type AssetLabelModalProps = {
  asset: AssetWithRelationsDto
  open: boolean
  onOpenChange: (open: boolean) => void
}

type OrientationPreset = "horizontal" | "portrait"

const ORIENTATION_PRESETS: {
  id: OrientationPreset
  label: string
  dimensions: LabelDimensions
}[] = [
  { id: "horizontal", label: "Horizontal", dimensions: HORIZONTAL_LABEL_DIMENSIONS },
  { id: "portrait", label: "Portrait", dimensions: PORTRAIT_LABEL_DIMENSIONS },
]

function dimensionsMatch(a: LabelDimensions, b: LabelDimensions) {
  return a.widthMm === b.widthMm && a.heightMm === b.heightMm
}

export function AssetLabelModal({
  asset,
  open,
  onOpenChange,
}: AssetLabelModalProps) {
  const [downloading, setDownloading] = useState(false)
  const [dimensions, setDimensions] = useState<LabelDimensions>(
    DEFAULT_LABEL_DIMENSIONS
  )

  const resolved = useMemo(
    () => resolveLabelDimensions(dimensions),
    [dimensions]
  )

  const activePreset = ORIENTATION_PRESETS.find((preset) =>
    dimensionsMatch(dimensions, preset.dimensions)
  )?.id

  const previewScale = Math.min(
    1,
    320 / Math.max(resolved.widthPx, resolved.heightPx)
  )

  function updateDimension(field: keyof LabelDimensions, rawValue: string) {
    const parsed = Number.parseInt(rawValue, 10)
    setDimensions((current) => ({
      ...current,
      [field]: clampDimension(parsed),
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[560px] gap-0 overflow-hidden p-0"
        showCloseButton
      >
        <DialogTitle className="sr-only">Asset label</DialogTitle>

        <div className="flex items-start gap-3 border-b px-5 pt-5 pb-4">
          <GovAmsLogo size={36} className="size-9" />
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">Asset label</h2>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">
              {asset.name} ·{" "}
              <span className="font-mono text-foreground/80">{asset.assetTag}</span>
            </p>
          </div>
        </div>

        <div className="px-5 pt-6 pb-2">
          <div className="mb-5 flex flex-wrap items-center justify-center gap-4">
            <div className="flex rounded-full bg-muted/80 p-0.5">
              {ORIENTATION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                    activePreset === preset.id
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => setDimensions(preset.dimensions)}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <label className="flex items-center gap-1.5">
                Width
                <span className="text-muted-foreground/70">(mm)</span>
                <input
                  type="number"
                  min={10}
                  max={300}
                  value={dimensions.widthMm}
                  onChange={(event) =>
                    updateDimension("widthMm", event.target.value)
                  }
                  className="w-14 rounded-sm border px-1.5 py-1 text-center font-mono text-xs text-foreground"
                />
              </label>
              <span aria-hidden>×</span>
              <label className="flex items-center gap-1.5">
                Height
                <span className="text-muted-foreground/70">(mm)</span>
                <input
                  type="number"
                  min={10}
                  max={300}
                  value={dimensions.heightMm}
                  onChange={(event) =>
                    updateDimension("heightMm", event.target.value)
                  }
                  className="w-14 rounded-sm border px-1.5 py-1 text-center font-mono text-xs text-foreground"
                />
              </label>
            </div>
          </div>

          <div className="flex h-[360px] items-center justify-center py-4">
            <div
              style={{
                transform: `scale(${previewScale})`,
                transformOrigin: "center center",
              }}
            >
              <AssetLabelArtwork asset={asset} dimensions={dimensions} />
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Output size{" "}
            <span className="font-mono text-foreground/80">{resolved.caption}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
          <p className="text-xs text-muted-foreground">
            Label regenerates if the QR or tag ID changes.
          </p>
          <Button
            size="sm"
            disabled={downloading}
            onClick={async () => {
              setDownloading(true)
              try {
                await downloadAssetLabelPdf(asset, { dimensions })
              } catch (error) {
                showToast.error(
                  error instanceof Error
                    ? error.message
                    : "Could not generate PDF"
                )
              } finally {
                setDownloading(false)
              }
            }}
          >
            {downloading ? (
              <Spinner className="size-4" />
            ) : (
              <DownloadSimpleIcon className="size-4" />
            )}
            Download PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
