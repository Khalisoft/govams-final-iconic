"use client"

import Link from "next/link"
import { useState } from "react"
import {
  InfoIcon,
  PaperPlaneRightIcon,
  PlusIcon,
  SparkleIcon,
} from "@phosphor-icons/react"

import { PromptSuggestions } from "@/components/ai/prompt-suggestions"
import {
  CommandCenterMessageContent,
  getMessageTypeLabel,
} from "@/components/command-center/command-center-message-content"
import { PulseInfoModal } from "@/components/command-center/pulse-info-modal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { useCommandCenterChat } from "@/hooks/use-command-center-chat"
import type { RiskLevel } from "@/lib/ai/dummy"
import { formatRelativeTime, getInitials } from "@/lib/format"
import {
  PULSE_DESCRIPTION,
  PULSE_FULL_NAME,
  PULSE_NAME,
  PULSE_TAGLINE,
} from "@/lib/pulse/constants"
import { useSession } from "@/hooks/use-session"
import { cn } from "@/lib/utils"

const TAB_PANEL_CLASS =
  "mt-0 flex min-h-0 flex-1 flex-col overflow-hidden data-[state=inactive]:hidden"

const RAIL_TAB_TRIGGER_CLASS =
  "rounded-none px-3.5 py-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground focus-visible:ring-0 focus-visible:outline-none data-[state=active]:bg-primary/10 data-[state=active]:font-semibold data-[state=active]:text-primary"

type ChatState = ReturnType<typeof useCommandCenterChat>

type PulseCommandCenterLayoutProps = {
  chat: ChatState
  assetHref: (id: string) => string
  resolveHref?: (href: string) => string
  alerts: Array<{
    id: string
    assetTag: string
    title: string
    detail: string
    severity: RiskLevel
  }>
  recommendations: Array<{
    id: string
    assetTag: string
    title: string
    action: string
    detail: string
  }>
  defaultRailTab?: "queries" | "alerts" | "actions"
}

export function PulseCommandCenterLayout({
  chat,
  assetHref,
  resolveHref = (href) => href,
  alerts,
  recommendations,
  defaultRailTab = "queries",
}: PulseCommandCenterLayoutProps) {
  const { data: session } = useSession()
  const [infoOpen, setInfoOpen] = useState(false)

  const sortedSessions = [...chat.sessions].sort(
    (a, b) => b.updatedAt - a.updatedAt
  )

  return (
    <div className="mx-auto flex h-full min-h-0 max-w-[1440px] flex-col overflow-hidden px-6 py-4">
      <header className="mb-3 shrink-0 border-b border-border/80 pb-3">
        <div className="flex items-center gap-3">
          <span className="relative flex size-9 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground">
            <span className="absolute -inset-0.5 rounded-md border border-primary/50" />
            <SparkleIcon className="size-4" weight="fill" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight">
                {PULSE_FULL_NAME}
              </h1>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="size-7 text-muted-foreground"
                aria-label="Pulse info"
                onClick={() => setInfoOpen(true)}
              >
                <InfoIcon className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <PulseInfoModal open={infoOpen} onOpenChange={setInfoOpen} />

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="flex min-h-0 flex-col overflow-hidden rounded-sm border bg-card">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3">
            <p className="min-w-0 truncate text-sm font-semibold">
              {chat.chatTitle}
            </p>
            <Badge
              variant="outline"
              className="shrink-0 gap-1 rounded-full border-primary/20 bg-primary/10 px-2 py-0 text-[9.5px] font-semibold tracking-wide text-primary uppercase"
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
              </span>
              Live
            </Badge>
          </div>

          <ScrollArea className="min-h-0 flex-1">
            <div className="space-y-4 px-4 py-4">
              {chat.messages.map((message) => {
                const typeLabel =
                  message.role === "assistant"
                    ? getMessageTypeLabel(message.structured)
                    : null

                return (
                  <div
                    key={message.id}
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
                        getInitials(session?.name ?? "U")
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
                            onClarify={chat.handleSend}
                            resolveHref={resolveHref}
                          />
                        ) : null}
                      </div>
                    </div>
                  </div>
                )
              })}
              {chat.isReplying ? (
                <div className="flex max-w-[88%] gap-2.5">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground">
                    <SparkleIcon className="size-3" weight="fill" />
                  </div>
                  <div className="rounded-sm border border-border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <span className="relative flex size-1.5">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60 opacity-75" />
                        <span className="relative inline-flex size-1.5 rounded-full bg-primary/80" />
                      </span>
                      Pulse is reviewing registry context…
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </ScrollArea>

          <div className="shrink-0 border-t px-4 py-3">
            <PromptSuggestions
              prompts={chat.quickPrompts}
              onSelect={chat.handleSend}
              label=""
              className="mb-3 space-y-0"
            />
            <div className="flex items-center gap-2 rounded-sm border bg-muted/30 px-3 py-1">
              <span className="font-mono text-sm font-semibold text-primary">
                ›
              </span>
              <Input
                value={chat.input}
                onChange={(event) => chat.setInput(event.target.value)}
                placeholder='Try a suggested prompt or ask about any asset in the registry'
                className="border-0 bg-transparent px-0 font-mono text-xs shadow-none focus-visible:ring-0"
                disabled={chat.isReplying}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !chat.isReplying) chat.handleSend()
                }}
              />
              <Button
                type="button"
                size="icon-sm"
                disabled={chat.isReplying}
                onClick={() => chat.handleSend()}
              >
                <PaperPlaneRightIcon className="size-4" />
              </Button>
            </div>
          </div>
        </section>

        <aside className="flex min-h-0 flex-col">
          <Tabs
            defaultValue={defaultRailTab}
            className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-sm border bg-card"
          >
            <TabsList className="h-auto w-full shrink-0 justify-start rounded-none border-b bg-transparent p-0">
              <TabsTrigger value="queries" className={RAIL_TAB_TRIGGER_CLASS}>
                Queries
                {chat.sessions.length > 0 ? (
                  <Badge
                    variant="secondary"
                    className="ml-1.5 font-mono text-[10px]"
                  >
                    {chat.sessions.length}
                  </Badge>
                ) : null}
              </TabsTrigger>
              <TabsTrigger value="alerts" className={RAIL_TAB_TRIGGER_CLASS}>
                Alerts
                {alerts.length > 0 ? (
                  <Badge
                    variant="secondary"
                    className="ml-1.5 font-mono text-[10px]"
                  >
                    {alerts.length}
                  </Badge>
                ) : null}
              </TabsTrigger>
              <TabsTrigger value="actions" className={RAIL_TAB_TRIGGER_CLASS}>
                Actions
                {recommendations.length > 0 ? (
                  <Badge
                    variant="secondary"
                    className="ml-1.5 font-mono text-[10px]"
                  >
                    {recommendations.length}
                  </Badge>
                ) : null}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="queries" className={TAB_PANEL_CLASS}>
              <ScrollArea className="min-h-0 flex-1">
                <div className="px-4 py-2">
                  <button
                    type="button"
                    onClick={chat.startNewChat}
                    className="mb-2 flex w-full items-center gap-2 rounded-sm border border-dashed px-3 py-2.5 text-left text-xs font-medium transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    <PlusIcon className="size-3.5 shrink-0 text-primary" />
                    New query
                  </button>

                  {sortedSessions.length === 0 ? (
                    <p className="py-4 text-xs text-muted-foreground">
                      No chats yet. Start a new query in {PULSE_NAME}.
                    </p>
                  ) : (
                    sortedSessions.map((session) => {
                      const isActive = session.id === chat.activeSessionId

                      return (
                        <button
                          key={session.id}
                          type="button"
                          onClick={() => chat.switchSession(session.id)}
                          className={cn(
                            "mb-1 w-full rounded-sm border px-3 py-2.5 text-left transition-colors",
                            isActive
                              ? "border-primary/30 bg-primary/5"
                              : "border-transparent hover:bg-muted/40"
                          )}
                        >
                          <p
                            className={cn(
                              "truncate font-mono text-[11.5px]",
                              isActive ? "text-foreground" : "text-foreground/90"
                            )}
                          >
                            <span className="text-primary">› </span>
                            {session.title}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                            Updated · {formatRelativeTime(session.updatedAt)}
                          </p>
                        </button>
                      )
                    })
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="alerts" className={TAB_PANEL_CLASS}>
              <ScrollArea className="min-h-0 flex-1">
                <div className="px-4 py-1">
                  {alerts.length === 0 ? (
                    <p className="py-4 text-xs text-muted-foreground">
                      No elevated-risk assets detected.
                    </p>
                  ) : (
                    alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="flex gap-2.5 border-t py-2.5 first:border-t-0"
                      >
                        <span
                          className={cn(
                            "w-0.5 shrink-0 rounded-full",
                            alert.severity === "high"
                              ? "bg-destructive"
                              : "bg-amber-500"
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium">{alert.title}</p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {alert.detail}
                          </p>
                        </div>
                        <Link
                          href={assetHref(alert.id)}
                          className="shrink-0 self-center text-[11px] font-medium text-foreground/80 hover:text-foreground"
                        >
                          View →
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="actions" className={TAB_PANEL_CLASS}>
              <ScrollArea className="min-h-0 flex-1">
                <div className="px-4 py-1">
                  {recommendations.map((item) => (
                    <div
                      key={item.id}
                      className="border-t py-2.5 first:border-t-0"
                    >
                      <p className="text-xs font-medium">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {item.detail}
                      </p>
                      <div className="mt-2 flex gap-1.5">
                        <Button size="sm" className="h-7 px-2.5 text-[11px]">
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2.5 text-[11px] text-muted-foreground"
                        >
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>
      </div>
    </div>
  )
}
