"use client"

import { cn } from "@/lib/utils"

export type PromptSuggestion = {
  label: string
  query: string
}

export function PromptSuggestions({
  prompts,
  onSelect,
  label = "Suggested prompts",
  className,
}: {
  prompts: PromptSuggestion[]
  onSelect: (query: string) => void
  label?: string
  className?: string
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {label ? (
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
      ) : null}
      <div className="flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {prompts.map((prompt) => (
          <button
            key={prompt.query}
            type="button"
            onClick={() => onSelect(prompt.query)}
            className="shrink-0 rounded-full border bg-background px-3 py-1.5 text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
          >
            {prompt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
