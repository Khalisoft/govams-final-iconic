import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const STATUS_STYLES: Record<string, string> = {
  active: "border-primary/20 bg-primary/10 text-primary",
  maintenance: "border-amber-500/20 bg-amber-500/10 text-amber-700",
  disposed: "border-muted-foreground/20 bg-muted text-muted-foreground",
  pending_disposal: "border-orange-500/20 bg-orange-500/10 text-orange-700",
  pending: "border-amber-500/20 bg-amber-500/10 text-amber-700",
  approved: "border-primary/20 bg-primary/10 text-primary",
  rejected: "border-destructive/20 bg-destructive/10 text-destructive",
  completed: "border-primary/20 bg-primary/10 text-primary",
  open: "border-sky-500/20 bg-sky-500/10 text-sky-700",
  in_progress: "border-amber-500/20 bg-amber-500/10 text-amber-700",
  cancelled: "border-muted-foreground/20 bg-muted text-muted-foreground",
  pending_dept_head: "border-orange-500/20 bg-orange-500/10 text-orange-700",
  pending_admin: "border-amber-500/20 bg-amber-500/10 text-amber-700",
  low: "border-primary/20 bg-primary/10 text-primary",
  medium: "border-amber-500/20 bg-amber-500/10 text-amber-700",
  high: "border-destructive/20 bg-destructive/10 text-destructive",
}

export function StatusPill({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const label = status.replace(/_/g, " ")
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-sm px-2 py-0.5 text-[11px] font-medium capitalize",
        STATUS_STYLES[status] ?? "border-border bg-muted text-muted-foreground",
        className
      )}
    >
      {label}
    </Badge>
  )
}
