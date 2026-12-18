"use client"

import { useEffect, useMemo, useState } from "react"
import {
  ArrowRightIcon,
  PaperPlaneRightIcon,
  SparkleIcon,
  XIcon,
} from "@phosphor-icons/react"

import { PromptSuggestions } from "@/components/ai/prompt-suggestions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  computeAssetRisk,
  computeProcurementRecommendation,
  generateDummyChatResponse,
  type RiskLevel,
} from "@/lib/ai/dummy"
import { formatDate, getInitials } from "@/lib/format"
import type { AssetWithRelationsDto } from "@/lib/validators/assets"
import { useSession } from "@/hooks/use-session"
import { cn } from "@/lib/utils"

type AssetMaintenanceSummary = {
  cost: string | null
}

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  responseType?: "text" | "risk"
}

const ASSET_QUICK_PROMPTS = [
  { label: "Risk level", query: "What's the risk level?" },
  { label: "Repair vs replace", query: "Should we repair or replace?" },
  { label: "Custodian", query: "Who holds this asset?" },
  { label: "Location", query: "Where is this asset located?" },
]

const INSIGHTS_PROMPTS = [
  { label: "Ask about this forecast", query: "Explain this failure forecast" },
  {
    label: "Compare with fleet average",
    query: "How does this asset compare with fleet average?",
  },
]

const TAB_PANEL_CLASS =
  "mt-0 flex min-h-0 flex-1 flex-col overflow-hidden data-[state=inactive]:hidden"

function failureProbability(level: RiskLevel) {
  if (level === "high") return 78
  if (level === "medium") return 64
  return 42
}

function remainingLifeDays(remainingMonths: number) {
  return Math.max(1, Math.round(remainingMonths * 30))
}

function inspectionByDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + Math.max(days, 7))
  return formatDate(date)
}

function isRiskQuery(query: string) {
  return query.toLowerCase().includes("risk")
}

export function AssetAiModal({
  asset,
  maintenance,
  open,
  onOpenChange,
  initialQuery,
}: {
  asset: AssetWithRelationsDto
  maintenance: AssetMaintenanceSummary[]
  open: boolean
  onOpenChange: (open: boolean) => void
  initialQuery?: string
}) {
  const { data: session } = useSession()
  const [input, setInput] = useState("")
  const [activeTab, setActiveTab] = useState("chat")
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const maintenanceTotal = useMemo(
    () => maintenance.reduce((sum, item) => sum + Number(item.cost ?? 0), 0),
    [maintenance]
  )

  const risk = useMemo(
    () =>
      computeAssetRisk({
        procurementDate: asset.procurementDate,
        expectedLifeYears: asset.expectedLifeYears ?? 5,
        maintenanceCount: maintenance.length,
      }),
    [asset, maintenance.length]
  )

  const recommendation = useMemo(
    () =>
      computeProcurementRecommendation({
        monetaryValue: Number(asset.monetaryValue),
        maintenanceTotal,
        maintenanceCount: maintenance.length,
      }),
    [asset.monetaryValue, maintenanceTotal, maintenance.length]
  )

  const assetContext = useMemo(
    () => [
      {
        name: asset.name,
        assetTag: asset.assetTag,
        custodianName: asset.custodianName,
        departmentName: asset.departmentName ?? null,
        location: asset.location,
        status: asset.status,
      },
    ],
    [asset]
  )

  const remainingDays = remainingLifeDays(risk.remainingMonths)
  const failurePct = failureProbability(risk.level)

  useEffect(() => {
    if (!open) return

    setActiveTab("chat")
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: `I'm focused on **${asset.name}** (${asset.assetTag}). Ask about custody, location, maintenance history, risk, or procurement recommendations for this asset.`,
        responseType: "text",
      },
    ])
    setInput(initialQuery ?? "")
  }, [open, asset.assetTag, asset.name, initialQuery])

  function handleSend(customQuery?: string) {
    const query = (customQuery ?? input).trim()
    if (!query) return

    const response = generateDummyChatResponse(query, assetContext)
    const riskResponse = isRiskQuery(query)

    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-user`, role: "user", content: query },
      {
        id: `${Date.now()}-assistant`,
        role: "assistant",
        content: riskResponse
          ? `Elevated — this unit's remaining useful life dropped to ${remainingDays} days after recent maintenance activity.`
          : response,
        responseType: riskResponse ? "risk" : "text",
      },
    ])
    setInput("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex h-[min(88vh,640px)] max-w-[560px] flex-col gap-0 overflow-hidden rounded-lg p-0 shadow-xl"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">
          Pulse — {asset.name} · {asset.assetTag}
        </DialogTitle>

        <header className="flex shrink-0 items-start justify-between gap-3 border-b px-5 py-4">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="relative flex size-8 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground">
              <span className="absolute -inset-0.5 rounded-md border border-primary/50" />
              <SparkleIcon className="size-3.5" weight="fill" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold">{asset.name}</h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px]">
                <span className="font-mono text-muted-foreground">
                  {asset.assetTag}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-primary">
                  <span className="size-1.5 rounded-full bg-primary" />
                  {asset.status.replace(/_/g, " ")}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-primary/20 bg-primary/10 px-2 py-0 text-[9.5px] font-semibold tracking-wide text-primary uppercase"
            >
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
              </span>
              Pulse
            </Badge>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="size-7 rounded-full"
              onClick={() => onOpenChange(false)}
              aria-label="Close"
            >
              <XIcon className="size-3" />
            </Button>
          </div>
        </header>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <TabsList className="h-auto w-full shrink-0 justify-start gap-4 rounded-none border-b bg-transparent px-5 pb-0">
            <TabsTrigger
              value="chat"
              className="rounded-none border-b-2 border-transparent px-0 py-2.5 text-xs data-[state=active]:border-foreground data-[state=active]:bg-transparent"
            >
              Chat
            </TabsTrigger>
            <TabsTrigger
              value="insights"
              className="rounded-none border-b-2 border-transparent px-0 py-2.5 text-xs data-[state=active]:border-foreground data-[state=active]:bg-transparent"
            >
              Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className={TAB_PANEL_CLASS}>
            <ScrollArea className="min-h-0 flex-1">
              <div className="space-y-3.5 px-5 py-4">
                {messages.map((message) => (
                  <AssetChatMessage
                    key={message.id}
                    message={message}
                    sessionName={session?.name}
                    remainingDays={remainingDays}
                    onViewInsights={() => setActiveTab("insights")}
                  />
                ))}
              </div>
            </ScrollArea>

            <ModalFoot
              label="Ask about this asset"
              prompts={ASSET_QUICK_PROMPTS}
              input={input}
              setInput={setInput}
              placeholder={`Ask about ${asset.name}…`}
              onSend={handleSend}
            />
          </TabsContent>

          <TabsContent value="insights" className={TAB_PANEL_CLASS}>
            <ScrollArea className="min-h-0 flex-1">
              <div className="px-5 py-4">
                <div className="py-2.5">
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="text-xs text-muted-foreground">
                      Failure probability, next 90 days
                    </span>
                    <span className="font-mono text-sm font-medium text-destructive">
                      {failurePct}%
                    </span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-destructive"
                      style={{ width: `${failurePct}%` }}
                    />
                  </div>
                </div>

                <InsightRow
                  label="Risk level"
                  value={
                    <span className="capitalize text-destructive">
                      {risk.level}
                    </span>
                  }
                />
                <InsightRow
                  label="Remaining useful life"
                  value={
                    <span className="font-mono">{remainingDays} days</span>
                  }
                />
                <InsightRow
                  label="Replacement recommendation"
                  value={
                    <Badge
                      variant="outline"
                      className="border-primary/20 bg-primary/10 text-[11px] text-primary"
                    >
                      {recommendation.action === "replace"
                        ? "High priority"
                        : "Low priority"}
                    </Badge>
                  }
                />

                <div className="mt-3 rounded-sm border bg-muted/30 px-3 py-2.5 text-xs leading-relaxed text-foreground/90">
                  <span className="font-semibold text-foreground">
                    Model note —
                  </span>{" "}
                  {recommendation.reason}
                </div>
              </div>
            </ScrollArea>

            <ModalFoot
              prompts={INSIGHTS_PROMPTS}
              input={input}
              setInput={setInput}
              placeholder={`Ask about ${asset.name}…`}
              onSend={handleSend}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

function AssetChatMessage({
  message,
  sessionName,
  remainingDays,
  onViewInsights,
}: {
  message: ChatMessage
  sessionName?: string
  remainingDays: number
  onViewInsights: () => void
}) {
  const isUser = message.role === "user"

  return (
    <div
      className={cn(
        "flex max-w-[90%] gap-2.5",
        isUser && "ml-auto flex-row-reverse"
      )}
    >
      <div
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-sm text-[9px] font-bold",
          isUser
            ? "bg-indigo-600 text-white"
            : "bg-primary text-primary-foreground"
        )}
      >
        {isUser ? (
          getInitials(sessionName ?? "U")
        ) : (
          <SparkleIcon className="size-3" weight="fill" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        {message.responseType === "risk" ? (
          <p className="mb-1 font-mono text-[9px] tracking-wide text-muted-foreground uppercase">
            Risk summary
          </p>
        ) : null}

        <div
          className={cn(
            "rounded-sm border px-3 py-2.5 text-xs leading-relaxed",
            isUser
              ? "border-indigo-200 bg-indigo-50 text-foreground/90 dark:border-indigo-900/40 dark:bg-indigo-950/30"
              : "border-border bg-muted/30 text-foreground/90"
          )}
        >
          <MessageBody content={message.content} />

          {message.responseType === "risk" ? (
            <div className="mt-2 overflow-hidden rounded-sm border bg-card">
              <div className="flex items-center gap-3.5 px-3.5 py-3">
                <p className="font-mono text-[26px] leading-none font-semibold text-destructive">
                  {remainingDays}d
                </p>
                <div>
                  <p className="text-xs font-medium">Estimated remaining life</p>
                  <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                    Recommend inspection before {inspectionByDate(remainingDays)}
                  </p>
                </div>
              </div>
              <div className="flex justify-end border-t bg-muted/20 px-3 py-2">
                <button
                  type="button"
                  onClick={onViewInsights}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-foreground/80 hover:text-foreground"
                >
                  View full insights
                  <ArrowRightIcon className="size-3" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function MessageBody({ content }: { content: string }) {
  const parts = content.split(/\*\*(.*?)\*\*/g)

  return (
    <p>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <strong key={index} className="font-semibold text-foreground">
            {part}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </p>
  )
}

function InsightRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between border-t py-2.5 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function ModalFoot({
  label,
  prompts,
  input,
  setInput,
  placeholder,
  onSend,
}: {
  label?: string
  prompts: Array<{ label: string; query: string }>
  input: string
  setInput: (value: string) => void
  placeholder: string
  onSend: (query?: string) => void
}) {
  return (
    <div className="shrink-0 border-t">
      {label ? (
        <PromptSuggestions
          prompts={prompts}
          onSelect={onSend}
          label={label}
          className="px-5 pt-3"
        />
      ) : (
        <PromptSuggestions
          prompts={prompts}
          onSelect={onSend}
          label=""
          className="px-5 pt-3"
        />
      )}
      <div className="flex items-center gap-2 px-5 pt-2 pb-4">
        <div className="flex flex-1 items-center gap-2 rounded-md border bg-muted/30 px-3 py-1">
          <span className="font-mono text-sm font-semibold text-primary">›</span>
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={placeholder}
            className="border-0 bg-transparent px-0 font-mono text-xs shadow-none focus-visible:ring-0"
            onKeyDown={(event) => {
              if (event.key === "Enter") onSend()
            }}
          />
          <Button type="button" size="icon-sm" onClick={() => onSend()}>
            <PaperPlaneRightIcon className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
