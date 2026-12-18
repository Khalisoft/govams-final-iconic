import { cn } from "@/lib/utils"

type MeterTone = "forest" | "ochre" | "brick"

const FILL: Record<MeterTone, string> = {
  forest: "bg-primary",
  ochre: "bg-amber-600",
  brick: "bg-destructive",
}

export function ComplianceMeter({
  value,
  tone = "forest",
  className,
}: {
  value: number
  tone?: MeterTone
  className?: string
}) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div
      className={cn(
        "h-1.5 overflow-hidden rounded-sm border bg-muted",
        className
      )}
    >
      <div
        className={cn("h-full transition-all", FILL[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

export function complianceToneFromPercent(pct: number): MeterTone {
  if (pct >= 90) return "forest"
  if (pct >= 80) return "ochre"
  return "brick"
}
