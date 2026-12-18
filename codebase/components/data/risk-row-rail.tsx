import type { RiskLevel } from "@/lib/ai/dummy"
import { cn } from "@/lib/utils"

const RAIL: Record<RiskLevel, string> = {
  high: "border-l-destructive",
  medium: "border-l-amber-600",
  low: "border-l-primary",
}

export function RiskRowRail({
  level,
  children,
  className,
}: {
  level: RiskLevel
  children: React.ReactNode
  className?: string
}) {
  return (
    <tr className={cn("border-l-[3px]", RAIL[level], className)}>
      {children}
    </tr>
  )
}
