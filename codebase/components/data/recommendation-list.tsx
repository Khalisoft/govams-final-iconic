import Link from "next/link"
import {
  ClockIcon,
  LightningIcon,
  PackageIcon,
  WarningIcon,
} from "@phosphor-icons/react"

import type { RiskLevel } from "@/lib/ai/dummy"
import { cn } from "@/lib/utils"

type RecommendationItem = {
  id: string
  title: string
  detail: string
  severity?: RiskLevel
  href?: string
  linkLabel?: string
}

const SEVERITY_ICON = {
  high: WarningIcon,
  medium: ClockIcon,
  low: PackageIcon,
}

const SEVERITY_BORDER = {
  high: "border-l-destructive",
  medium: "border-l-amber-600",
  low: "border-l-primary",
}

export function RecommendationList({
  items,
  footer,
  className,
}: {
  items: RecommendationItem[]
  footer?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("rounded-sm border bg-card", className)}>
      <div className="flex items-center justify-between border-b px-5 py-4">
        <div>
          <h2 className="text-sm font-bold">AI Recommendation Panel</h2>
          <p className="text-[11.5px] text-muted-foreground">
            Ranked by predicted urgency
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-sm bg-primary/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase">
          <LightningIcon className="size-2.5" weight="fill" />
          AI
        </span>
      </div>
      <div>
        {items.map((item) => {
          const severity = item.severity ?? "medium"
          const Icon = SEVERITY_ICON[severity]
          return (
            <div
              key={item.id}
              className={cn(
                "flex gap-2.5 border-b border-l-[3px] px-5 py-3 last:border-b-0",
                SEVERITY_BORDER[severity]
              )}
            >
              <div
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-sm",
                  severity === "high" && "bg-destructive/10 text-destructive",
                  severity === "medium" && "bg-amber-500/10 text-amber-700",
                  severity === "low" && "bg-primary/10 text-primary"
                )}
              >
                <Icon className="size-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold">{item.title}</p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="mt-1 inline-block text-[11px] font-semibold text-primary hover:underline"
                  >
                    {item.linkLabel ?? "View asset →"}
                  </Link>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
      {footer ? (
        <div className="flex items-center justify-between border-t px-5 py-3">
          {footer}
        </div>
      ) : null}
    </div>
  )
}
