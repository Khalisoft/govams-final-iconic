import { CheckIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

type DisposalStatus =
  | "pending_dept_head"
  | "pending_admin"
  | "approved"
  | "rejected"

const STEPS = [
  { key: "requested", label: "Requested" },
  { key: "dept_head", label: "Dept. Head" },
  { key: "admin", label: "Administrator" },
] as const

function getStepState(
  stepKey: (typeof STEPS)[number]["key"],
  status: DisposalStatus
): "done" | "current" | "pending" {
  if (status === "rejected") {
    if (stepKey === "requested") return "done"
    if (stepKey === "dept_head" && status === "rejected") return "current"
    return "pending"
  }

  if (status === "pending_dept_head") {
    if (stepKey === "requested") return "done"
    if (stepKey === "dept_head") return "current"
    return "pending"
  }

  if (status === "pending_admin") {
    if (stepKey === "requested" || stepKey === "dept_head") return "done"
    if (stepKey === "admin") return "current"
    return "pending"
  }

  // approved / disposed
  return "done"
}

export function ApprovalStepper({ status }: { status: DisposalStatus }) {
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, index) => {
        const state = getStepState(step.key, status)
        return (
          <div key={step.key} className="flex items-center">
            <div
              className={cn(
                "flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap",
                state === "pending" && "text-muted-foreground",
                state !== "pending" && "text-foreground"
              )}
            >
              <span
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border",
                  state === "done" &&
                    "border-primary bg-primary text-primary-foreground",
                  state === "current" && "border-primary text-primary",
                  state === "pending" && "border-border bg-card"
                )}
              >
                {state === "done" ? (
                  <CheckIcon className="size-2.5" weight="bold" />
                ) : null}
              </span>
              <span className="hidden sm:inline">{step.label}</span>
            </div>
            {index < STEPS.length - 1 ? (
              <span
                className={cn(
                  "mx-1 h-px w-4 shrink-0",
                  state === "done" ? "bg-primary" : "bg-border"
                )}
              />
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
