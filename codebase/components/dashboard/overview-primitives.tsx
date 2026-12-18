import Link from "next/link"

import { cn } from "@/lib/utils"

export function OverviewPanel({
  children,
  className,
  padClassName,
}: {
  children: React.ReactNode
  className?: string
  padClassName?: string
}) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-sm border border-border bg-card",
        className
      )}
    >
      <div className={cn("flex min-h-0 flex-1 flex-col p-3.5", padClassName)}>
        {children}
      </div>
    </div>
  )
}

export function OverviewEyebrow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        "mb-2 text-[10px] font-semibold tracking-[0.1em] text-primary/80 uppercase",
        className
      )}
    >
      {children}
    </p>
  )
}

export function OverviewSectionHead({
  title,
  action,
  className,
}: {
  title: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3", className)}>
      <h3 className="text-sm font-semibold tracking-tight text-primary">{title}</h3>
      {action}
    </div>
  )
}

export function OverviewLink({
  href,
  children,
  className,
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary",
        className
      )}
    >
      {children}
    </Link>
  )
}
