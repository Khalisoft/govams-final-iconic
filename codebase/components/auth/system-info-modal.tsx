"use client"

import * as React from "react"
import {
  CaretLeftIcon,
  CaretRightIcon,
  InfoIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { systemSlides } from "@/lib/auth/system-slides"

type SystemInfoModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SystemInfoModal({ open, onOpenChange }: SystemInfoModalProps) {
  const [activeIndex, setActiveIndex] = React.useState(0)
  const slide = systemSlides[activeIndex]
  const SlideIcon = slide.icon

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setActiveIndex(0)
    }
    onOpenChange(nextOpen)
  }

  function goTo(index: number) {
    const total = systemSlides.length
    setActiveIndex(((index % total) + total) % total)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0">
        <div className="border-b bg-primary/5 px-6 py-5">
          <DialogHeader className="gap-2">
            <div className="flex items-center gap-2 text-primary">
              <InfoIcon className="size-5" weight="fill" />
              <span className="text-xs font-semibold tracking-[0.2em] uppercase">
                System capabilities
              </span>
            </div>
            <DialogTitle className="text-xl">{slide.title}</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              {slide.description}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-6 py-6">
          <div className="mb-6 flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center bg-primary/10 text-primary">
              <SlideIcon className="size-6" weight="duotone" />
            </div>
            <ul className="space-y-2.5">
              {slide.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm leading-relaxed text-foreground/90"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-4 border-t pt-4">
            <div className="flex items-center gap-1.5">
              {systemSlides.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Go to slide ${index + 1}: ${item.title}`}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    "h-1.5 transition-all",
                    index === activeIndex
                      ? "w-6 bg-primary"
                      : "w-1.5 bg-primary/25 hover:bg-primary/40"
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground tabular-nums">
                {activeIndex + 1} / {systemSlides.length}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => goTo(activeIndex - 1)}
                aria-label="Previous slide"
              >
                <CaretLeftIcon />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => goTo(activeIndex + 1)}
                aria-label="Next slide"
              >
                <CaretRightIcon />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function SystemInfoTrigger({
  onClick,
  className,
}: {
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 text-xs font-medium text-primary transition-colors hover:text-primary/80",
        className
      )}
    >
      <InfoIcon className="size-4" weight="fill" />
      What can GovAMS do?
    </button>
  )
}
