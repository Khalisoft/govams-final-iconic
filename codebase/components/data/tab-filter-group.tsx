"use client"

import { cn } from "@/lib/utils"

export type TabFilterOption = {
  value: string
  label: string
  icon?: React.ReactNode
}

export function TabFilterGroup({
  options,
  value,
  onChange,
  className,
}: {
  options: TabFilterOption[]
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <div
      className={cn(
        "inline-flex overflow-hidden rounded-sm border",
        className
      )}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "flex items-center gap-1.5 border-r px-3.5 py-1.5 text-xs font-semibold transition-colors last:border-r-0",
            value === option.value
              ? "bg-primary/10 text-primary"
              : "bg-card text-muted-foreground hover:bg-muted/50"
          )}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  )
}
