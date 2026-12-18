"use client"

import Link from "next/link"
import {
  ArrowsLeftRightIcon,
  CubeIcon,
  PlusIcon,
  RecycleIcon,
  SparkleIcon,
  WrenchIcon,
} from "@phosphor-icons/react"

import { OverviewEyebrow } from "@/components/dashboard/overview-primitives"
import { cn } from "@/lib/utils"

const ACTIONS = [
  {
    label: "Register",
    href: null as string | null,
    icon: PlusIcon,
    primary: true,
  },
  {
    label: "Registry",
    href: "/dashboard/assets",
    icon: CubeIcon,
  },
  {
    label: "Transfer",
    href: "/dashboard/transfers",
    icon: ArrowsLeftRightIcon,
  },
  {
    label: "Maintenance",
    href: "/dashboard/maintenance",
    icon: WrenchIcon,
  },
  {
    label: "Disposal",
    href: "/dashboard/disposal",
    icon: RecycleIcon,
  },
  {
    label: "Pulse",
    href: "/dashboard/command-center",
    icon: SparkleIcon,
  },
] as const

export function DashboardQuickActions({
  onRegister,
}: {
  onRegister: () => void
}) {
  return (
    <div className="shrink-0">
      <OverviewEyebrow>Quick actions</OverviewEyebrow>
      <div className="grid grid-cols-6 gap-2">
        {ACTIONS.map((action) => {
          const Icon = action.icon
          const isPrimary = "primary" in action && action.primary

          const content = (
            <>
              <span
                className={cn(
                  "flex size-5 items-center justify-center",
                  isPrimary ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary"
                )}
              >
                <Icon className="size-4" weight={isPrimary ? "bold" : "regular"} />
              </span>
              <span
                className={cn(
                  "text-[10.5px] font-medium",
                  isPrimary ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary"
                )}
              >
                {action.label}
              </span>
            </>
          )

          const className = cn(
            "group flex flex-col items-center gap-1.5 rounded-sm border px-1.5 py-2.5 text-center transition-colors",
            isPrimary
              ? "border-primary bg-primary hover:bg-primary/90"
              : "border-border bg-card hover:border-primary/30 hover:bg-primary/5"
          )

          if (!action.href) {
            return (
              <button
                key={action.label}
                type="button"
                onClick={onRegister}
                className={className}
              >
                {content}
              </button>
            )
          }

          return (
            <Link key={action.label} href={action.href} className={className}>
              {content}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
