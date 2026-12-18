"use client"

import { ScrollArea } from "@/components/ui/scroll-area"
import type { QueryHistoryItem } from "@/hooks/use-command-center-chat"
import { formatRelativeTime } from "@/lib/format"
import { cn } from "@/lib/utils"

export function CommandCenterQueriesTab({
  queries,
  onSelect,
  activeQuery,
}: {
  queries: QueryHistoryItem[]
  onSelect: (query: string) => void
  activeQuery?: string | null
}) {
  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="space-y-1 p-4">
        {queries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No queries yet. Ask a question in the chat to build your history.
          </p>
        ) : (
          queries.map((item) => (
            <button
              key={item.query}
              type="button"
              onClick={() => onSelect(item.query)}
              className={cn(
                "w-full rounded-sm border px-3 py-2.5 text-left text-xs transition-colors hover:bg-muted/50",
                activeQuery === item.query && "border-primary/30 bg-primary/5"
              )}
            >
              <p className="line-clamp-2 font-medium text-foreground">
                {item.query}
              </p>
              <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                Answered · {formatRelativeTime(item.answeredAt)}
              </p>
            </button>
          ))
        )}
      </div>
    </ScrollArea>
  )
}
