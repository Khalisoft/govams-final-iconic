import { cn } from "@/lib/utils"

type KpiTone = "default" | "forest" | "ochre" | "brick"

const TONE_BORDER: Record<KpiTone, string> = {
  default: "border-l-border",
  forest: "border-l-primary",
  ochre: "border-l-amber-600",
  brick: "border-l-destructive",
}

export function KpiCard({
  label,
  value,
  meta,
  tone = "default",
  className,
}: {
  label: string
  value: string | number
  meta?: React.ReactNode
  tone?: KpiTone
  className?: string
}) {
  return (
    <div
      className={cn(
        "rounded-sm border border-l-[3px] bg-card p-4",
        TONE_BORDER[tone],
        className
      )}
    >
      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      {meta ? (
        <div className="mt-1 text-[11px] text-muted-foreground">{meta}</div>
      ) : null}
    </div>
  )
}

export function KpiRow({
  children,
  columns = 4,
  className,
}: {
  children: React.ReactNode
  columns?: 4 | 6
  className?: string
}) {
  return (
    <div
      className={cn(
        "grid gap-3",
        columns === 6
          ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-6"
          : "grid-cols-2 lg:grid-cols-4",
        className
      )}
    >
      {children}
    </div>
  )
}
