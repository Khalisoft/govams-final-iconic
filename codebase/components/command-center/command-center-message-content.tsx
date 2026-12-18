import Link from "next/link"
import {
  ArrowRightIcon,
  CheckIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { StatusPill } from "@/components/data/status-pill"
import {
  getListRowRisk,
  RESPONSE_TYPE_LABELS,
  type StructuredChatResponse,
} from "@/lib/ai/dummy"
import { cn } from "@/lib/utils"

export function CommandCenterMessageContent({
  structured,
  assetHref,
  onClarify,
  resolveHref = (href) => href,
}: {
  structured?: StructuredChatResponse
  assetHref: (assetId: string) => string
  onClarify?: (query: string) => void
  resolveHref?: (href: string) => string
}) {
  if (!structured) return null

  const responseType = structured.responseType ?? "text"

  return (
    <div className="mt-2 space-y-2">
      {structured.assetCard ? (
        <ProfileCard
          structured={structured}
          assetHref={assetHref}
        />
      ) : null}

      {structured.assetList?.length ? (
        <StructuredListCard
          structured={structured}
          assetHref={assetHref}
          resolveHref={resolveHref}
        />
      ) : null}

      {structured.aggregate ? (
        <AggregateCard structured={structured} resolveHref={resolveHref} />
      ) : null}

      {structured.rankedList?.length ? (
        <RankedListCard structured={structured} resolveHref={resolveHref} />
      ) : null}

      {structured.confirmation ? (
        <ConfirmationCard structured={structured} />
      ) : null}

      {structured.clarificationOptions?.length ? (
        <ClarificationOptions
          options={structured.clarificationOptions}
          onSelect={onClarify}
        />
      ) : null}

      {structured.summary?.length && !structured.aggregate ? (
        <div className="overflow-hidden rounded-sm border">
          <dl className="divide-y px-3 py-1 text-xs">
            {structured.summary.map((row) => (
              <div key={row.label} className="flex justify-between gap-4 py-2">
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="text-right font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {structured.cta && responseType !== "list" && responseType !== "aggregate" ? (
        <ResponseCta
          cta={structured.cta}
          assetHref={assetHref}
          resolveHref={resolveHref}
        />
      ) : null}
    </div>
  )
}

export function getMessageTypeLabel(structured?: StructuredChatResponse) {
  if (!structured?.responseType) return null
  return RESPONSE_TYPE_LABELS[structured.responseType]
}

function ProfileCard({
  structured,
  assetHref,
}: {
  structured: StructuredChatResponse
  assetHref: (assetId: string) => string
}) {
  const card = structured.assetCard!
  const href =
    structured.cta?.href ??
    (card.assetId ? assetHref(card.assetId) : undefined)

  return (
    <div className="overflow-hidden rounded-sm border bg-card">
      <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-2">
        <span className="text-sm font-semibold">{card.name}</span>
        <span className="font-mono text-[10.5px] text-muted-foreground">
          {card.assetTag}
        </span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-y border-t">
        <ProfileField label="Location" value={card.location ?? card.departmentName ?? "—"} />
        <ProfileField label="Custodian" value={card.custodianName} />
        <ProfileField label="Department" value={card.departmentName ?? "—"} />
        <ProfileField
          label="Status"
          value={
            card.status ? (
              <StatusPill status={card.status} className="capitalize" />
            ) : (
              "—"
            )
          }
        />
      </div>
      {href ? (
        <div className="flex justify-end border-t bg-muted/20 px-3 py-2">
          <Link
            href={href}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-foreground/80 hover:text-foreground"
          >
            View full asset record
            <ArrowRightIcon className="size-3" />
          </Link>
        </div>
      ) : null}
    </div>
  )
}

function ProfileField({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="px-3 py-2">
      <p className="text-[9.5px] tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="mt-0.5 text-xs font-medium">{value}</div>
    </div>
  )
}

function StructuredListCard({
  structured,
  assetHref,
  resolveHref,
}: {
  structured: StructuredChatResponse
  assetHref: (assetId: string) => string
  resolveHref: (href: string) => string
}) {
  const list = structured.assetList!

  return (
    <div className="overflow-hidden rounded-sm border bg-card">
      {structured.listHeader ? (
        <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-2 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">
          <span>{structured.listHeader.title}</span>
          <span>{structured.listHeader.count} results</span>
        </div>
      ) : null}
      {list.map((card) => (
        <div
          key={card.assetId ?? card.assetTag}
          className="flex items-center gap-2.5 border-t px-3 py-2.5 text-xs first:border-t-0"
        >
          <span
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              card.riskLevel === "high"
                ? "bg-destructive"
                : "bg-amber-500"
            )}
          />
          <span className="w-24 shrink-0 font-mono text-[11px] text-muted-foreground">
            {card.assetTag}
          </span>
          <span className="min-w-0 flex-1 truncate font-medium">{card.name}</span>
          <span className="shrink-0 text-[11px] font-semibold text-destructive">
            {getListRowRisk(card)}
          </span>
        </div>
      ))}
      {structured.cta ? (
        <div className="flex justify-end border-t bg-muted/20 px-3 py-2">
          <ResponseCta
            cta={structured.cta}
            assetHref={assetHref}
            resolveHref={resolveHref}
            inlineSolid
          />
        </div>
      ) : null}
    </div>
  )
}

function AggregateCard({
  structured,
  resolveHref,
}: {
  structured: StructuredChatResponse
  resolveHref: (href: string) => string
}) {
  const aggregate = structured.aggregate!

  return (
    <div className="overflow-hidden rounded-sm border bg-card">
      <div className="flex items-center gap-4 px-4 py-3">
        <p className="font-mono text-3xl font-semibold tabular-nums">
          {aggregate.value}
        </p>
        <div>
          <p className="text-xs font-medium">{aggregate.label}</p>
          <p className="mt-0.5 text-[10.5px] text-muted-foreground">
            {aggregate.detail}
          </p>
        </div>
      </div>
      {structured.cta ? (
        <div className="flex justify-end border-t bg-muted/20 px-3 py-2">
          <ResponseCta
            cta={structured.cta}
            assetHref={() => "#"}
            resolveHref={resolveHref}
          />
        </div>
      ) : null}
    </div>
  )
}

function RankedListCard({
  structured,
  resolveHref,
}: {
  structured: StructuredChatResponse
  resolveHref: (href: string) => string
}) {
  return (
    <div className="rounded-sm border bg-card px-3.5 py-3">
      {structured.rankedList!.map((row) => (
        <div key={row.rank} className="flex items-center gap-2 py-1.5">
          <span className="w-3.5 font-mono text-[10px] text-muted-foreground">
            {row.rank}
          </span>
          <span className="w-28 shrink-0 truncate text-[11.5px]">{row.label}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-foreground"
              style={{ width: `${Math.max(8, (row.value / row.max) * 100)}%` }}
            />
          </div>
          <span className="w-4 text-right font-mono text-[11px] text-muted-foreground">
            {row.value}
          </span>
        </div>
      ))}
      {structured.cta ? (
        <ResponseCta
          cta={structured.cta}
          assetHref={() => "#"}
          resolveHref={resolveHref}
          className="mt-2"
        />
      ) : null}
    </div>
  )
}

function ConfirmationCard({ structured }: { structured: StructuredChatResponse }) {
  const confirmation = structured.confirmation!

  return (
    <div className="overflow-hidden rounded-sm border border-primary/20 bg-primary/5">
      <div className="px-3.5 py-3">
        <div className="mb-2 flex items-center gap-2">
          <CheckIcon className="size-4 text-primary" weight="bold" />
          <p className="text-xs font-semibold">{confirmation.title}</p>
        </div>
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-2">
          {confirmation.fields.map((field) => (
            <div key={field.label}>
              <p className="text-[9.5px] tracking-wide text-muted-foreground uppercase">
                {field.label}
              </p>
              <p className="font-mono text-[11.5px] font-medium">{field.value}</p>
            </div>
          ))}
        </div>
      </div>
      {confirmation.footer || confirmation.linkLabel ? (
        <div className="flex items-center justify-between border-t border-primary/15 px-3.5 py-2">
          {confirmation.footer ? (
            <span className="text-[11px] text-muted-foreground">
              {confirmation.footer}
            </span>
          ) : (
            <span />
          )}
          {confirmation.linkLabel ? (
            <button
              type="button"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-foreground/80 hover:text-foreground"
            >
              {confirmation.linkLabel}
              <ArrowRightIcon className="size-3" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function ClarificationOptions({
  options,
  onSelect,
}: {
  options: NonNullable<StructuredChatResponse["clarificationOptions"]>
  onSelect?: (query: string) => void
}) {
  return (
    <div className="space-y-1.5">
      {options.map((option) => (
        <button
          key={option.tag}
          type="button"
          onClick={() => onSelect?.(option.query)}
          className="flex w-full items-center justify-between rounded-sm border bg-card px-3 py-2 text-left text-[11.5px] transition-colors hover:bg-muted/40"
        >
          <span>{option.label}</span>
          <span className="font-mono text-[10px] text-muted-foreground">
            {option.tag}
          </span>
        </button>
      ))}
    </div>
  )
}

function ResponseCta({
  cta,
  resolveHref,
  inlineSolid = false,
  className,
}: {
  cta: NonNullable<StructuredChatResponse["cta"]>
  assetHref: (assetId: string) => string
  resolveHref: (href: string) => string
  inlineSolid?: boolean
  className?: string
}) {
  const href = cta.href ? resolveHref(cta.href) : undefined

  if (cta.variant === "solid" || inlineSolid) {
    return (
      <Button size="sm" className={cn("h-8 gap-1.5 text-[11px]", className)}>
        {cta.label}
        <ArrowRightIcon className="size-3" />
      </Button>
    )
  }

  if (cta.variant === "ghost") {
    const inner = (
      <>
        {cta.label}
        <ArrowRightIcon className="size-3" />
      </>
    )

    if (href) {
      return (
        <Button
          asChild
          variant="outline"
          size="sm"
          className={cn("mt-1 h-8 gap-1.5 text-[11px]", className)}
        >
          <Link href={href}>{inner}</Link>
        </Button>
      )
    }

    return (
      <Button
        variant="outline"
        size="sm"
        className={cn("mt-1 h-8 gap-1.5 text-[11px]", className)}
      >
        {inner}
      </Button>
    )
  }

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "inline-flex items-center gap-1 text-[11px] font-semibold text-foreground/80 hover:text-foreground",
          className
        )}
      >
        {cta.label}
        <ArrowRightIcon className="size-3" />
      </Link>
    )
  }

  return null
}
