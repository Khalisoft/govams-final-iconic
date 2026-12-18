import { cn } from "@/lib/utils"

type AnalyticsMetric = {
  label: string
  value: string | number
  hint?: string
  tone?: "default" | "warning" | "danger" | "accent"
}

const TONE_STYLES = {
  default: "",
  warning: "text-amber-700 dark:text-amber-400",
  danger: "text-destructive",
  accent: "text-primary",
}

export function AnalyticsStrip({
  metrics,
  className,
  compact = false,
}: {
  metrics: AnalyticsMetric[]
  className?: string
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 divide-x overflow-hidden rounded-sm border bg-card",
        className
      )}
    >
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className={cn(
            "flex min-w-0 flex-1 flex-col justify-center sm:px-3",
            compact ? "px-2.5 py-2" : "px-3 py-2.5 sm:px-4"
          )}
        >
          <p className="truncate text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            {metric.label}
          </p>
          <p
            className={cn(
              "mt-0.5 font-semibold tabular-nums tracking-tight",
              compact ? "text-base" : "text-lg sm:text-xl",
              metric.tone ? TONE_STYLES[metric.tone] : "text-primary"
            )}
          >
            {metric.value}
          </p>
          {metric.hint ? (
            <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
              {metric.hint}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  )
}
