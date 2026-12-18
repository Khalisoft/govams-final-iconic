"use client"

import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

type PageLoadingProps = {
  label?: string
  className?: string
}

export function PageLoading({
  label = "Loading…",
  className,
}: PageLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 py-12 text-center",
        className
      )}
    >
      <Spinner className="size-8 text-primary" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}
