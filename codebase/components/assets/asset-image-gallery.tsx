"use client"

import { useState } from "react"
import {
  CaretLeftIcon,
  CaretRightIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

type AssetImageGalleryProps = {
  images: string[]
  alt: string
  className?: string
  variant?: "default" | "rail" | "detail"
}

export function AssetImageGallery({
  images,
  alt,
  className,
  variant = "default",
}: AssetImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  if (images.length === 0) return null

  const openLightbox = (index: number) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const showPrev = () => {
    setLightboxIndex((current) => (current - 1 + images.length) % images.length)
  }

  const showNext = () => {
    setLightboxIndex((current) => (current + 1) % images.length)
  }

  if (variant === "detail") {
    return (
      <>
        <div className={cn("flex gap-2", className)}>
          {images.length > 1 ? (
            <div className="flex shrink-0 flex-col gap-1.5">
              {images.map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  className={cn(
                    "flex size-10 items-center justify-center overflow-hidden rounded-sm border bg-muted/30 transition-colors",
                    index === activeIndex
                      ? "border-foreground border-[1.5px]"
                      : "border-border hover:border-foreground/40"
                  )}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show image ${index + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}

          <button
            type="button"
            className="group relative aspect-square min-w-0 flex-1 overflow-hidden rounded-sm border bg-muted/20"
            onClick={() => openLightbox(activeIndex)}
            aria-label="View full image"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activeIndex]}
              alt={alt}
              className="size-full object-contain p-2 transition-transform group-hover:scale-[1.01]"
            />
          </button>
        </div>

        <Lightbox
          alt={alt}
          images={images}
          lightboxIndex={lightboxIndex}
          lightboxOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          onPrev={showPrev}
          onNext={showNext}
          onOpenChange={setLightboxOpen}
        />
      </>
    )
  }

  if (variant === "rail") {
    return (
      <>
        <div className={cn("flex h-[132px] gap-2", className)}>
          {images.length > 1 ? (
            <div className="flex shrink-0 flex-col gap-1.5">
              {images.map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  className={cn(
                    "flex size-[30px] items-center justify-center overflow-hidden rounded-sm border bg-muted/30 transition-colors",
                    index === activeIndex
                      ? "border-foreground border-[1.5px]"
                      : "border-border hover:border-foreground/40"
                  )}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show image ${index + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}

          <button
            type="button"
            className="group relative min-w-0 flex-1 overflow-hidden rounded-sm border"
            onClick={() => openLightbox(activeIndex)}
            aria-label="View full image"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activeIndex]}
              alt={alt}
              className="size-full object-cover transition-transform group-hover:scale-[1.01]"
            />
          </button>
        </div>

        <Lightbox
          alt={alt}
          images={images}
          lightboxIndex={lightboxIndex}
          lightboxOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          onPrev={showPrev}
          onNext={showNext}
          onOpenChange={setLightboxOpen}
        />
      </>
    )
  }

  return (
    <>
      <div className={cn("flex gap-3 border-b bg-muted/10 p-4", className)}>
        <button
          type="button"
          className="group relative size-44 shrink-0 overflow-hidden border bg-background"
          onClick={() => openLightbox(activeIndex)}
          aria-label="View full image"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[activeIndex]}
            alt={alt}
            className="size-full object-cover transition-transform group-hover:scale-[1.02]"
          />
          <span className="absolute inset-x-0 bottom-0 bg-black/45 px-2 py-1 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
            View full size
          </span>
        </button>

        {images.length > 1 ? (
          <div className="flex min-w-0 flex-wrap content-start gap-2">
            {images.map((url, index) => (
              <button
                key={`${url}-${index}`}
                type="button"
                className={cn(
                  "size-16 shrink-0 overflow-hidden border bg-background transition-all hover:opacity-90",
                  index === activeIndex && "ring-2 ring-primary ring-offset-1"
                )}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show image ${index + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <Lightbox
        alt={alt}
        images={images}
        lightboxIndex={lightboxIndex}
        lightboxOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onPrev={showPrev}
        onNext={showNext}
        onOpenChange={setLightboxOpen}
      />
    </>
  )
}

function Lightbox({
  alt,
  images,
  lightboxIndex,
  lightboxOpen,
  onClose,
  onPrev,
  onNext,
  onOpenChange,
}: {
  alt: string
  images: string[]
  lightboxIndex: number
  lightboxOpen: boolean
  onClose: () => void
  onPrev: () => void
  onNext: () => void
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={lightboxOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-4xl gap-0 overflow-hidden border-0 bg-black/95 p-0 text-white"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">Asset photos</DialogTitle>
        <div className="relative flex min-h-[60vh] items-center justify-center p-4">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-3 right-3 z-10 text-white hover:bg-white/10"
            onClick={onClose}
          >
            <XIcon className="size-5" />
          </Button>

          {images.length > 1 ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute left-3 z-10 text-white hover:bg-white/10"
                onClick={onPrev}
              >
                <CaretLeftIcon className="size-6" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-3 z-10 text-white hover:bg-white/10"
                onClick={onNext}
              >
                <CaretRightIcon className="size-6" />
              </Button>
            </>
          ) : null}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[lightboxIndex]}
            alt={alt}
            className="max-h-[75vh] max-w-full object-contain"
          />

          {images.length > 1 ? (
            <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-white/70">
              {lightboxIndex + 1} / {images.length}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
