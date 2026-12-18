"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { SparkleIcon } from "@phosphor-icons/react"

import { useAssets } from "@/hooks/queries/use-assets"
import {
  buildPulseContext,
  getPulseQuickPrompts,
} from "@/lib/ai/pulse-scenarios"
import { cn } from "@/lib/utils"

const FALLBACK_PROMPTS = [
  { label: "Locate asset", query: "Where is the primary generator?" },
  { label: "High-risk", query: "High-risk assets across all agency units" },
  { label: "Maintenance", query: "List assets under maintenance" },
  { label: "Disposal", query: "Which assets need disposal review?" },
]

export function DashboardAiPanel({ className }: { className?: string }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const { data: assetsResult } = useAssets({ limit: 100 })
  const assets = assetsResult?.data ?? []

  const quickPrompts = useMemo(() => {
    if (assets.length === 0) return FALLBACK_PROMPTS
    return getPulseQuickPrompts(buildPulseContext(assets)).slice(0, 4)
  }, [assets])

  function goToCommandCenter(text?: string) {
    const q = (text ?? query).trim()
    if (q) {
      router.push(`/dashboard/command-center?q=${encodeURIComponent(q)}`)
    } else {
      router.push("/dashboard/command-center")
    }
  }

  return (
    <div
      className={cn(
        "shrink-0 rounded-sm border border-primary/15 bg-gradient-to-b from-primary/5 to-primary/10",
        className
      )}
    >
      <div className="p-3.5">
        <div className="mb-2.5 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-[2px] bg-primary px-2 py-1 text-[9.5px] font-semibold tracking-wide text-primary-foreground uppercase">
            <SparkleIcon className="size-3" weight="fill" />
            AI-assisted
          </span>
          <span className="text-[11.5px] text-muted-foreground">
            Plain-language registry search
          </span>
        </div>

        <div className="flex overflow-hidden rounded-[2px] border border-primary/15 bg-card">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ask about location, risk, or maintenance in plain language…"
            className="min-w-0 flex-1 border-none bg-transparent px-3 py-2 text-xs outline-none placeholder:text-muted-foreground"
            onKeyDown={(event) => {
              if (event.key === "Enter") goToCommandCenter()
            }}
          />
          <button
            type="button"
            aria-label="Search"
            onClick={() => goToCommandCenter()}
            className="flex w-9 shrink-0 items-center justify-center bg-primary text-primary-foreground transition-opacity hover:opacity-90"
          >
            →
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt.label}
              type="button"
              onClick={() => goToCommandCenter(prompt.query)}
              className="rounded-full border border-primary/15 bg-card px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
            >
              {prompt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
