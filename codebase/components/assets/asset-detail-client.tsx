"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowLeftIcon,
  ArrowsLeftRightIcon,
  ChatsCircleIcon,
  PencilSimpleIcon,
  RecycleIcon,
  SparkleIcon,
  WrenchIcon,
} from "@phosphor-icons/react"

import { ComplianceMeter } from "@/components/data/compliance-meter"
import { StatusPill } from "@/components/data/status-pill"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  computeAssetRisk,
  computeProcurementRecommendation,
  type RiskLevel,
} from "@/lib/ai/dummy"
import { formatCurrency, formatDate } from "@/lib/format"
import { endpoints } from "@/lib/api/endpoints"
import { canRegisterAssets, isReadOnly } from "@/lib/auth/permissions"
import { getAssetImageUrls } from "@/lib/assets/images"
import { cn } from "@/lib/utils"
import { useAsset } from "@/hooks/queries/use-assets"
import { useMaintenanceByAsset } from "@/hooks/queries/use-maintenance"
import { useTransfersByAsset } from "@/hooks/queries/use-transfers"
import { useSession } from "@/hooks/use-session"

import { AssetActionModals } from "./asset-action-modals"
import { AssetAiModal } from "./asset-ai-modal"
import { AssetImageGallery } from "./asset-image-gallery"
import { AssetLabelModal } from "./asset-label-modal"

export function AssetDetailClient({ id }: { id: string }) {
  const { data: session } = useSession()
  const { data: asset, isLoading } = useAsset(id)
  const { data: transfers } = useTransfersByAsset(id)
  const { data: maintenance } = useMaintenanceByAsset(id)

  const [transferOpen, setTransferOpen] = useState(false)
  const [maintenanceOpen, setMaintenanceOpen] = useState(false)
  const [disposalOpen, setDisposalOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [labelOpen, setLabelOpen] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)

  const risk = useMemo(() => {
    if (!asset) return null
    return computeAssetRisk({
      procurementDate: asset.procurementDate,
      expectedLifeYears: asset.expectedLifeYears ?? 5,
      maintenanceCount: maintenance?.length ?? 0,
    })
  }, [asset, maintenance])

  const recommendation = useMemo(() => {
    if (!asset) return null
    return computeProcurementRecommendation({
      monetaryValue: Number(asset.monetaryValue),
      maintenanceTotal:
        maintenance?.reduce((sum, item) => sum + Number(item.cost ?? 0), 0) ??
        0,
      maintenanceCount: maintenance?.length ?? 0,
    })
  }, [asset, maintenance])

  if (isLoading) {
    return (
      <div className="-mx-6 flex min-h-0 flex-1 flex-col px-6 pb-6">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <Button variant="ghost" size="icon-sm" className="shrink-0" asChild>
            <Link href="/dashboard/assets" aria-label="Back to asset registry">
              <ArrowLeftIcon className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <Spinner className="size-6" />
        </div>
      </div>
    )
  }

  if (!asset || !risk || !recommendation) {
    return (
      <div className="-mx-6 flex min-h-0 flex-1 flex-col px-6 pb-6">
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <Button variant="ghost" size="icon-sm" className="shrink-0" asChild>
            <Link href="/dashboard/assets" aria-label="Back to asset registry">
              <ArrowLeftIcon className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="flex flex-1 flex-col justify-center space-y-4">
          <p className="text-sm text-muted-foreground">Asset not found.</p>
          <Link
            href="/dashboard/assets"
            className="text-sm font-medium text-primary hover:underline"
          >
            Back to registry
          </Link>
        </div>
      </div>
    )
  }

  const readOnly = session ? isReadOnly(session) : true
  const canEdit = session ? canRegisterAssets(session) : false
  const canAct = canEdit || !readOnly
  const imageUrls = getAssetImageUrls(asset)
  const failurePct =
    risk.level === "high" ? 78 : risk.level === "medium" ? 45 : 18

  const latestTransfer = transfers?.[0]
  const assignedSince = latestTransfer
    ? formatDate(latestTransfer.createdAt)
    : formatDate(asset.createdAt)

  return (
    <>
      <div className="-mx-6 flex min-h-0 flex-1 flex-col overflow-hidden px-6 pb-6">
        <header className="shrink-0 border-b border-border/60 pb-3">
          <div className="flex items-start gap-2">
            <Button
              variant="ghost"
              size="icon-sm"
              className="mt-0.5 shrink-0"
              asChild
            >
              <Link href="/dashboard/assets" aria-label="Back to asset registry">
                <ArrowLeftIcon className="size-4" />
              </Link>
            </Button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h1 className="text-base font-semibold tracking-tight">
                  {asset.name}
                </h1>
                <div className="flex items-center gap-3">
                  <StatusFlag
                    label={asset.status.replace(/_/g, " ")}
                    tone={asset.status === "active" ? "active" : "neutral"}
                  />
                  {risk.level !== "low" ? (
                    <StatusFlag
                      label={`${risk.level} risk`}
                      tone={risk.level === "high" ? "danger" : "caution"}
                    />
                  ) : null}
                </div>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">
                  {asset.departmentName ?? "—"}
                </span>
                <span className="text-border">·</span>
                <span>Custodian</span>
                <span className="font-medium text-foreground">
                  {asset.custodianName}
                </span>
                <span className="text-border">·</span>
                <span className="font-mono font-medium text-foreground">
                  {formatCurrency(asset.monetaryValue)}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto pt-4 xl:grid-cols-[1fr_300px]">
          <div className="flex min-h-0 min-w-0 flex-col">
            <Tabs defaultValue="overview" className="flex min-h-0 flex-1 flex-col">
              <TabsList className="mb-3 h-auto w-fit gap-1 rounded-sm bg-muted/50 p-1">
                <DetailTab value="overview">Overview</DetailTab>
                <DetailTab value="custody">
                  Custody
                  <TabCount count={transfers?.length ?? 0} />
                </DetailTab>
                <DetailTab value="maintenance">
                  Maintenance
                  <TabCount count={maintenance?.length ?? 0} />
                </DetailTab>
                <DetailTab value="insights">Insights</DetailTab>
              </TabsList>

              <TabsContent value="overview" className="mt-0 min-h-0 flex-1">
                <Panel>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="min-w-0">
                      {imageUrls.length > 0 ? (
                        <AssetImageGallery
                          images={imageUrls}
                          alt={asset.name}
                          variant="detail"
                        />
                      ) : (
                        <div className="flex aspect-square w-full items-center justify-center rounded-sm border border-dashed bg-muted/20 text-sm text-muted-foreground">
                          No photos recorded
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <PanelTitle>Key details</PanelTitle>
                      <FieldGrid singleColumn>
                        <DetailField
                          label="Asset tag"
                          value={asset.assetTag}
                          mono
                        />
                        <DetailField
                          label="Serial number"
                          value={asset.serialNumber ?? "—"}
                          mono
                        />
                        <DetailField
                          label="Category"
                          value={asset.categoryName ?? "—"}
                        />
                        <DetailField
                          label="Department"
                          value={asset.departmentName ?? "—"}
                        />
                        <DetailField
                          label="Custodian"
                          value={asset.custodianName}
                        />
                        <DetailField
                          label="Location"
                          value={asset.location ?? "—"}
                        />
                      </FieldGrid>
                    </div>
                  </div>

                  <PanelTitle className="mt-4">Additional information</PanelTitle>
                  <FieldGrid>
                    <DetailField
                      label="Procurement date"
                      value={formatDate(asset.procurementDate)}
                      mono
                    />
                    <DetailField
                      label="Monetary value"
                      value={formatCurrency(asset.monetaryValue)}
                      mono
                    />
                    <DetailField
                      label="Expected life"
                      value={
                        asset.expectedLifeYears
                          ? `${asset.expectedLifeYears} years`
                          : "—"
                      }
                    />
                    <DetailField
                      label="Remaining useful life"
                      value={`${risk.remainingMonths} mo`}
                      mono
                    />
                    <DetailField
                      label="Notes"
                      value={
                        asset.notes?.trim() ||
                        "No notes recorded for this asset."
                      }
                      wide
                      empty={!asset.notes?.trim()}
                    />
                  </FieldGrid>
                </Panel>
              </TabsContent>

              <TabsContent value="custody" className="mt-0 space-y-2.5">
                <Panel>
                  <PanelTitle>
                    Current custody
                    <span className="count">Effective {formatDate(new Date())}</span>
                  </PanelTitle>
                  <FieldGrid>
                    <DetailField label="Custodian" value={asset.custodianName} />
                    <DetailField
                      label="Department"
                      value={asset.departmentName ?? "—"}
                    />
                    <DetailField
                      label="Location"
                      value={asset.location ?? "—"}
                    />
                    <DetailField
                      label="Assigned since"
                      value={assignedSince}
                      mono
                    />
                  </FieldGrid>
                </Panel>

                <Panel>
                  <PanelTitle>
                    Transfer history
                    <span className="count">
                      {transfers?.length ?? 0} record
                      {(transfers?.length ?? 0) === 1 ? "" : "s"}
                    </span>
                  </PanelTitle>
                  {(transfers ?? []).length === 0 ? (
                    <EmptyState message="No transfer records yet." />
                  ) : (
                    <DataTable
                      columns={[
                        { key: "date", label: "Date", width: "16%", mono: true },
                        { key: "from", label: "From", width: "28%" },
                        { key: "to", label: "To", width: "28%" },
                        { key: "by", label: "Recorded by" },
                      ]}
                      rows={(transfers ?? []).map((row) => ({
                        id: row.id,
                        date: formatDate(row.createdAt),
                        from: row.fromDepartmentName,
                        to: row.toDepartmentName,
                        by: row.initiatedByName,
                      }))}
                    />
                  )}
                </Panel>
              </TabsContent>

              <TabsContent value="maintenance" className="mt-0">
                <Panel>
                  <PanelTitle>
                    Maintenance history
                    <span className="count">
                      {maintenance?.length ?? 0} record
                      {(maintenance?.length ?? 0) === 1 ? "" : "s"}
                    </span>
                  </PanelTitle>
                  {(maintenance ?? []).length === 0 ? (
                    <EmptyState message="No maintenance records yet." />
                  ) : (
                    <DataTable
                      columns={[
                        { key: "date", label: "Date", width: "16%", mono: true },
                        {
                          key: "description",
                          label: "Description",
                          width: "36%",
                        },
                        {
                          key: "technician",
                          label: "Technician",
                          width: "20%",
                        },
                        { key: "cost", label: "Cost", width: "14%", mono: true },
                        { key: "status", label: "Status" },
                      ]}
                      rows={(maintenance ?? []).map((row) => ({
                        id: row.id,
                        date: formatDate(row.createdAt),
                        description: row.title,
                        technician: row.assignedTo ?? row.reportedByName,
                        cost: row.cost
                          ? formatCurrency(row.cost)
                          : formatCurrency(0),
                        status: <StatusPill status={row.status} />,
                      }))}
                    />
                  )}
                  {canAct ? (
                    <div className="mt-2.5">
                      <button
                        type="button"
                        className="text-sm font-medium text-foreground hover:underline"
                        onClick={() => setMaintenanceOpen(true)}
                      >
                        Log a maintenance request →
                      </button>
                    </div>
                  ) : null}
                </Panel>
              </TabsContent>

              <TabsContent value="insights" className="mt-0">
                <InsightsPanel
                  failurePct={failurePct}
                  risk={risk}
                  recommendation={recommendation}
                  onAskAi={() => setAiOpen(true)}
                />
              </TabsContent>
            </Tabs>
          </div>

          <aside className="flex shrink-0 flex-col gap-2.5 xl:sticky xl:top-0 xl:self-start">
            <Panel compact>
              <RailTitle>Actions</RailTitle>
              <div className="grid grid-cols-2 gap-2">
                <ActionButton
                  tone="primary"
                  className="col-span-2"
                  onClick={() => setAiOpen(true)}
                >
                  <SparkleIcon className="size-3.5" />
                  Ask AI
                </ActionButton>
                {canAct && !readOnly ? (
                  <ActionButton onClick={() => setTransferOpen(true)}>
                    <ArrowsLeftRightIcon className="size-3.5" />
                    Transfer
                  </ActionButton>
                ) : null}
                {canAct && !readOnly ? (
                  <ActionButton onClick={() => setMaintenanceOpen(true)}>
                    <WrenchIcon className="size-3.5" />
                    Maintenance
                  </ActionButton>
                ) : null}
                {canAct && !readOnly ? (
                  <ActionButton
                    tone="danger"
                    onClick={() => setDisposalOpen(true)}
                  >
                    <RecycleIcon className="size-3.5" />
                    Dispose
                  </ActionButton>
                ) : null}
                {canEdit ? (
                  <ActionButton onClick={() => setEditOpen(true)}>
                    <PencilSimpleIcon className="size-3.5" />
                    Edit asset
                  </ActionButton>
                ) : null}
              </div>
            </Panel>

            <button
              type="button"
              onClick={() => setLabelOpen(true)}
              className="flex justify-center rounded-sm border bg-card p-3 transition-colors hover:bg-muted/30"
              aria-label={`Open label for ${asset.assetTag}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/${endpoints.assets.qr(id)}`}
                alt=""
                className="size-16 bg-white p-1"
              />
            </button>

            <Panel compact>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <RailTitle className="mb-0">AI Insights</RailTitle>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
                    <span className="size-1 rounded-full bg-primary" />
                    Live
                  </span>
                  <button
                    type="button"
                    onClick={() => setAiOpen(true)}
                    className="inline-flex size-7 items-center justify-center rounded-sm border border-primary/20 bg-primary/10 text-primary hover:bg-primary/15"
                    aria-label="Ask AI about this asset"
                  >
                    <ChatsCircleIcon className="size-3.5" />
                  </button>
                </div>
              </div>
              <AiMetrics
                failurePct={failurePct}
                risk={risk}
                recommendation={recommendation}
                compact
              />
            </Panel>
          </aside>
        </div>
      </div>

      <AssetLabelModal
        asset={asset}
        open={labelOpen}
        onOpenChange={setLabelOpen}
      />

      <AssetAiModal
        asset={asset}
        maintenance={maintenance ?? []}
        open={aiOpen}
        onOpenChange={setAiOpen}
      />

      <AssetActionModals
        asset={asset}
        transferOpen={transferOpen}
        onTransferOpenChange={setTransferOpen}
        maintenanceOpen={maintenanceOpen}
        onMaintenanceOpenChange={setMaintenanceOpen}
        disposalOpen={disposalOpen}
        onDisposalOpenChange={setDisposalOpen}
        editOpen={editOpen}
        onEditOpenChange={setEditOpen}
      />
    </>
  )
}

function DetailTab({
  value,
  children,
}: {
  value: string
  children: React.ReactNode
}) {
  return (
    <TabsTrigger
      value={value}
      className="h-auto rounded-sm px-3 py-1.5 text-sm text-muted-foreground shadow-none data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
    >
      {children}
    </TabsTrigger>
  )
}

function TabCount({ count }: { count: number }) {
  if (!count) return null
  return (
    <span className="ml-1 tabular-nums text-muted-foreground">({count})</span>
  )
}

function StatusFlag({
  label,
  tone,
}: {
  label: string
  tone: "active" | "danger" | "caution" | "neutral"
}) {
  const styles = {
    active: "text-primary",
    danger: "text-destructive",
    caution: "text-amber-700",
    neutral: "text-muted-foreground",
  }
  const dotStyles = {
    active: "bg-primary",
    danger: "bg-destructive",
    caution: "bg-amber-600",
    neutral: "bg-muted-foreground",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium capitalize",
        styles[tone]
      )}
    >
      <span className={cn("size-1.5 rounded-full", dotStyles[tone])} />
      {label}
    </span>
  )
}

function Panel({
  children,
  compact,
}: {
  children: React.ReactNode
  compact?: boolean
}) {
  return (
    <section className="rounded-sm border bg-card">
      <div className={cn(compact ? "p-3.5" : "p-4")}>{children}</div>
    </section>
  )
}

function PanelTitle({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <h2
      className={cn(
        "mb-2 flex items-center justify-between text-sm font-semibold [&_.count]:text-xs [&_.count]:font-normal [&_.count]:text-muted-foreground",
        className
      )}
    >
      {children}
    </h2>
  )
}

function RailTitle({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <h3
      className={cn(
        "mb-2.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase",
        className
      )}
    >
      {children}
    </h3>
  )
}

function FieldGrid({
  children,
  singleColumn,
}: {
  children: React.ReactNode
  singleColumn?: boolean
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-1 [&>.field-wide]:col-span-1",
        !singleColumn && "sm:grid-cols-2 [&>.field-wide]:sm:col-span-2"
      )}
    >
      {children}
    </dl>
  )
}

function DetailField({
  label,
  value,
  mono,
  wide,
  empty,
}: {
  label: string
  value: string
  mono?: boolean
  wide?: boolean
  empty?: boolean
}) {
  return (
    <div
      className={cn(
        "border-t border-border py-1.5 first:border-t-0 sm:[&:nth-child(-n+2)]:border-t-0",
        wide && "field-wide"
      )}
    >
      <dt className="mb-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd
        className={cn(
          "text-sm",
          mono && "font-mono text-xs",
          !mono && "font-medium",
          empty && "font-normal text-muted-foreground"
        )}
      >
        {value}
      </dd>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <p className="py-6 text-center text-sm text-muted-foreground">{message}</p>
  )
}

function DataTable({
  columns,
  rows,
}: {
  columns: Array<{
    key: string
    label: string
    width?: string
    mono?: boolean
  }>
  rows: Array<Record<string, React.ReactNode> & { id: string }>
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="border-b border-border/60 pb-1.5 text-left text-[10px] font-medium tracking-wide text-muted-foreground uppercase"
                style={col.width ? { width: col.width } : undefined}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-border first:border-t-0">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    "py-2 align-middle text-xs",
                    col.mono && "font-mono"
                  )}
                >
                  {row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ActionButton({
  children,
  onClick,
  tone = "default",
  className,
}: {
  children: React.ReactNode
  onClick: () => void
  tone?: "default" | "primary" | "danger"
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-sm border px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors",
        tone === "default" &&
          "border-border bg-background text-foreground/80 hover:bg-muted/40",
        tone === "primary" &&
          "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
        tone === "danger" &&
          "border-border bg-background text-destructive hover:bg-destructive/5",
        className
      )}
    >
      {children}
    </button>
  )
}

function RecommendBadge({ action }: { action: "repair" | "replace" }) {
  const isReplace = action === "replace"
  return (
    <span
      className={cn(
        "rounded-sm px-2 py-0.5 text-xs font-semibold capitalize",
        isReplace
          ? "bg-destructive/10 text-destructive"
          : "bg-primary/10 text-primary"
      )}
    >
      {isReplace ? "High priority" : "Low priority"}
    </span>
  )
}

function AiMetrics({
  failurePct,
  risk,
  recommendation,
  compact,
  onAskAi,
}: {
  failurePct: number
  risk: { level: RiskLevel; remainingMonths: number }
  recommendation: { action: "repair" | "replace"; reason: string }
  compact?: boolean
  onAskAi?: () => void
}) {
  return (
    <>
      <div className="border-t border-border py-1.5 first:border-t-0">
        <div className="mb-1 flex items-baseline justify-between">
          <span className="text-xs text-muted-foreground">
            {compact
              ? "Failure probability"
              : "Failure probability, next 90 days"}
          </span>
          <span
            className={cn(
              "font-mono text-sm font-medium",
              risk.level === "high" && "text-destructive"
            )}
          >
            {failurePct}%
          </span>
        </div>
        <ComplianceMeter
          value={failurePct}
          tone={
            risk.level === "high"
              ? "brick"
              : risk.level === "medium"
                ? "ochre"
                : "forest"
          }
          className="h-1 rounded-sm"
        />
      </div>

      <SimpleRow
        label="Risk level"
        value={
          <StatusFlag
            label={risk.level}
            tone={
              risk.level === "high"
                ? "danger"
                : risk.level === "medium"
                  ? "caution"
                  : "active"
            }
          />
        }
      />
      <SimpleRow
        label={compact ? "Remaining life" : "Remaining useful life"}
        value={
          risk.remainingMonths < 1
            ? "< 1 mo"
            : `${risk.remainingMonths} mo`
        }
        mono
      />
      <SimpleRow
        label={compact ? "Recommendation" : "Replacement recommendation"}
        value={<RecommendBadge action={recommendation.action} />}
      />

      <div className="mt-2 rounded-sm border bg-muted/30 p-2.5 text-xs leading-relaxed text-muted-foreground">
        {compact ? (
          recommendation.reason
        ) : (
          <>
            <strong className="font-medium text-foreground">Model note —</strong>{" "}
            {recommendation.reason}
            {recommendation.action === "repair"
              ? " A targeted inspection is a lower-cost path than early replacement."
              : " Consider scheduling replacement within the next procurement cycle."}
          </>
        )}
      </div>

      {!compact && onAskAi ? (
        <button
          type="button"
          onClick={onAskAi}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-sm border border-primary/20 bg-primary/10 px-2 py-2 text-sm font-medium text-primary hover:bg-primary/15"
        >
          <ChatsCircleIcon className="size-3.5" />
          Ask AI Assistant
        </button>
      ) : null}
    </>
  )
}

function InsightsPanel({
  failurePct,
  risk,
  recommendation,
  onAskAi,
}: {
  failurePct: number
  risk: { level: RiskLevel; remainingMonths: number }
  recommendation: { action: "repair" | "replace"; reason: string }
  onAskAi: () => void
}) {
  return (
    <Panel>
      <PanelTitle>
        Failure forecast
        <span className="count">Model v2.1 · updated daily</span>
      </PanelTitle>
      <AiMetrics
        failurePct={failurePct}
        risk={risk}
        recommendation={recommendation}
        onAskAi={onAskAi}
      />
    </Panel>
  )
}

function SimpleRow({
  label,
  value,
  mono,
}: {
  label: string
  value: React.ReactNode
  mono?: boolean
}) {
  return (
    <div className="flex items-center justify-between border-t border-border py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("font-medium", mono && "font-mono")}>{value}</span>
    </div>
  )
}
