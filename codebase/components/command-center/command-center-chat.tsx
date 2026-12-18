"use client"

import { PaperPlaneRightIcon, SparkleIcon } from "@phosphor-icons/react"

import { PromptSuggestions } from "@/components/ai/prompt-suggestions"
import {
  CommandCenterMessageContent,
  getMessageTypeLabel,
} from "@/components/command-center/command-center-message-content"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  useCommandCenterChat,
  type CommandCenterChatMessage,
} from "@/hooks/use-command-center-chat"
import { getInitials } from "@/lib/format"
import { useSession } from "@/hooks/use-session"
import { cn } from "@/lib/utils"

type ChatState = ReturnType<typeof useCommandCenterChat>

export function CommandCenterChatPanel({
  className,
  showHistory = false,
  compact = false,
  assetHref = (id) => `/dashboard/assets/${id}`,
  chat,
}: {
  className?: string
  showHistory?: boolean
  compact?: boolean
  assetHref?: (assetId: string) => string
  chat: ChatState
}) {
  const { data: session } = useSession()
  const {
    input,
    setInput,
    messages,
    sessions,
    activeSessionId,
    chatTitle,
    handleSend,
    switchSession,
    startNewChat,
    isReplying,
    quickPrompts,
  } = chat

  const sortedSessions = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt)

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      {showHistory ? (
        <aside className="hidden w-60 shrink-0 border-r bg-muted/30 p-4 lg:block">
          <Button
            variant="outline"
            size="sm"
            className="mb-3 w-full"
            onClick={startNewChat}
          >
            New query
          </Button>
          <p className="mb-2 px-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
            Recent
          </p>
          <div className="space-y-0.5">
            {sortedSessions.length === 0 ? (
              <p className="px-2 text-xs text-muted-foreground">No recent chats</p>
            ) : (
              sortedSessions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchSession(item.id)}
                  className={cn(
                    "w-full truncate rounded-sm px-2.5 py-2 text-left text-xs hover:bg-muted",
                    item.id === activeSessionId
                      ? "bg-primary/5 text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {item.title}
                </button>
              ))
            )}
          </div>
        </aside>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col">
        {!compact ? (
          <div className="shrink-0 border-b px-4 py-2.5">
            <p className="truncate text-sm font-semibold">{chatTitle}</p>
          </div>
        ) : null}
        <ScrollArea className="min-h-0 flex-1 px-4 py-4">
          <div className="space-y-4 pr-2">
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                sessionName={session?.name}
                assetHref={assetHref}
              />
            ))}
            {isReplying ? (
              <div className="flex max-w-[88%] gap-2.5">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground">
                  <SparkleIcon className="size-3" weight="fill" />
                </div>
                <div className="rounded-sm border border-border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
                  Pulse is reviewing registry context…
                </div>
              </div>
            ) : null}
          </div>
        </ScrollArea>

        <div className="shrink-0 space-y-3 border-t px-4 py-3">
          {!compact ? (
            <PromptSuggestions prompts={quickPrompts} onSelect={handleSend} />
          ) : null}
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about any asset, agency unit, or maintenance record…"
              disabled={isReplying}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isReplying) handleSend()
              }}
            />
            <Button
              type="button"
              size="icon"
              disabled={isReplying}
              onClick={() => handleSend()}
            >
              <PaperPlaneRightIcon className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function CommandCenterChat({
  className,
  showHistory = false,
  initialQuery,
  onQueryConsumed,
  compact = false,
  demoTranscript = false,
  assetHref,
  chat,
}: {
  className?: string
  showHistory?: boolean
  initialQuery?: string
  onQueryConsumed?: () => void
  compact?: boolean
  demoTranscript?: boolean
  assetHref?: (assetId: string) => string
  chat?: ChatState
}) {
  const internal = useCommandCenterChat({
    initialQuery,
    onQueryConsumed,
    demoTranscript,
  })

  return (
    <CommandCenterChatPanel
      className={className}
      showHistory={showHistory}
      compact={compact}
      assetHref={assetHref}
      chat={chat ?? internal}
    />
  )
}

function ChatMessage({
  message,
  sessionName,
  assetHref,
}: {
  message: CommandCenterChatMessage
  sessionName?: string
  assetHref: (assetId: string) => string
}) {
  const typeLabel =
    message.role === "assistant" ? getMessageTypeLabel(message.structured) : null

  return (
    <div
      className={cn(
        "flex max-w-[88%] gap-2.5",
        message.role === "user" && "ml-auto flex-row-reverse"
      )}
    >
      <div
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-sm text-[9px] font-bold",
          message.role === "user"
            ? "bg-indigo-600 text-white"
            : "bg-primary text-primary-foreground"
        )}
      >
        {message.role === "user" ? (
          getInitials(sessionName ?? "U")
        ) : (
          <SparkleIcon className="size-3" weight="fill" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        {typeLabel ? (
          <p className="mb-1 font-mono text-[9.5px] tracking-wide text-muted-foreground uppercase">
            {typeLabel}
          </p>
        ) : null}
        <div
          className={cn(
            "rounded-sm border px-3 py-2.5 text-xs leading-relaxed",
            message.role === "user"
              ? "border-indigo-200 bg-indigo-50 text-foreground/90 dark:border-indigo-900/40 dark:bg-indigo-950/30"
              : "border-border bg-muted/30 text-foreground/90"
          )}
        >
          <p>{message.content}</p>
          {message.role === "assistant" ? (
            <CommandCenterMessageContent
              structured={message.structured}
              assetHref={assetHref}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}

export type { CommandCenterChatMessage } from "@/hooks/use-command-center-chat"
