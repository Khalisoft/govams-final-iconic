"use client"

import Link from "next/link"
import { useMemo } from "react"

import {
  OverviewLink,
  OverviewSectionHead,
} from "@/components/dashboard/overview-primitives"
import { computeAssetRisk, type RiskLevel } from "@/lib/ai/dummy"
import type { DashboardStatsDto } from "@/lib/validators/dashboard"
import type { AssetWithRelationsDto } from "@/lib/validators/assets"
import { cn } from "@/lib/utils"

const STATUS_COLORS = {
  active: "#1d8044",
  maintenance: "#a8702b",
  pending_disposal: "#b5453a",
  disposed: "#d3d0c6",
} as const

type StatusStats = Pick<
  DashboardStatsDto,
  "totalAssets" | "activeAssets" | "underMaintenance" | "pendingDisposal" | "disposed"
>

export function RegistryStatusRing({ stats }: { stats: StatusStats }) {
  const slices = useMemo(
    () => [
      { label: "Active", value: stats.activeAssets, color: STATUS_COLORS.active },
      {
        label: "Maintenance",
        value: stats.underMaintenance,
        color: STATUS_COLORS.maintenance,
      },
      {
        label: "Pending disposal",
        value: stats.pendingDisposal,
        color: STATUS_COLORS.pending_disposal,
      },
      { label: "Disposed", value: stats.disposed, color: STATUS_COLORS.disposed },
    ],
    [stats]
  )

  const total = Math.max(stats.totalAssets, 1)
  const r = 52
  const stroke = 16
  const cx = 66
  const cy = 66
  const circumference = 2 * Math.PI * r

  let offset = 0
  const rings = slices
    .filter((slice) => slice.value > 0)
    .map((slice) => {
      const length = (slice.value / total) * circumference
      const element = (
        <circle
          key={slice.label}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={slice.color}
          strokeWidth={stroke}
          strokeDasharray={`${length} ${circumference - length}`}
          strokeDashoffset={-offset}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      )
      offset += length
      return element
    })

  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold tracking-tight text-primary">
          Registry status
        </h3>
        <span className="text-[10.5px] text-muted-foreground">All units</span>
      </div>
      <div className="flex items-center gap-4">
        <svg width={104} height={104} viewBox="0 0 132 132" className="shrink-0">
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="var(--status-forest-bg)"
            strokeWidth={stroke}
          />
          {rings}
          <text
            x={cx}
            y={62}
            textAnchor="middle"
            className="fill-primary text-[26px] font-semibold"
          >
            {stats.totalAssets}
          </text>
          <text
            x={cx}
            y={79}
            textAnchor="middle"
            className="fill-muted-foreground text-[10.5px] tracking-wide uppercase"
          >
            total
          </text>
        </svg>
        <div className="min-w-0 flex-1 space-y-1.5">
          {slices.map((slice) => (
            <div key={slice.label} className="flex items-center text-xs">
              <span
                className="mr-2 size-1.5 shrink-0 rounded-[2px]"
                style={{ backgroundColor: slice.color }}
              />
              <span className="flex-1 text-muted-foreground">{slice.label}</span>
              <span className="font-mono text-xs text-primary">
                {String(slice.value).padStart(2, "0")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PredictiveMaintenanceList({
  assets,
}: {
  assets: AssetWithRelationsDto[]
}) {
  const items = useMemo(() => {
    return assets
      .map((asset) => ({
        asset,
        risk: computeAssetRisk({
          procurementDate: asset.procurementDate,
          expectedLifeYears: asset.expectedLifeYears ?? 5,
        }),
      }))
      .sort((a, b) => a.risk.remainingMonths - b.risk.remainingMonths)
      .slice(0, 3)
  }, [assets])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex shrink-0 items-center justify-between">
        <OverviewSectionHead title="Predictive maintenance" className="mb-0" />
        <span className="rounded-[2px] bg-primary/10 px-1.5 py-0.5 text-[9.5px] font-semibold tracking-wide text-primary uppercase">
          RUL model
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-evenly">
        {items.length === 0 ? (
          <p className="text-xs text-muted-foreground">No assets in scope yet.</p>
        ) : (
          items.map(({ asset, risk }) => (
            <PredictiveMaintenanceRow
              key={asset.id}
              assetTag={asset.assetTag}
              name={asset.name}
              departmentName={asset.departmentName ?? "—"}
              remainingMonths={risk.remainingMonths}
              level={risk.level}
              href={`/dashboard/assets/${asset.id}`}
            />
          ))
        )}
      </div>

      <div className="mt-2 shrink-0 border-t pt-2">
        <OverviewLink href="/dashboard/maintenance">
          View full maintenance forecast →
        </OverviewLink>
      </div>
    </div>
  )
}

function PredictiveMaintenanceRow({
  assetTag,
  name,
  departmentName,
  remainingMonths,
  level,
  href,
}: {
  assetTag: string
  name: string
  departmentName: string
  remainingMonths: number
  level: RiskLevel
  href: string
}) {
  const days = Math.max(1, Math.round(remainingMonths * 30.4))
  const indicator =
    level === "high" ? "bg-destructive" : level === "medium" ? "bg-amber-600" : "bg-primary/40"

  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 border-t border-border py-1.5 first:border-t-0 hover:opacity-90"
    >
      <span className={cn("w-1 self-stretch rounded-[2px]", indicator)} />
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10.5px] text-muted-foreground">{assetTag}</p>
        <p className="truncate text-xs font-medium">
          {name} — {departmentName}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-mono text-xs font-medium">{days} days</p>
        <p className="text-[9.5px] tracking-wide text-muted-foreground uppercase">
          Est. RUL
        </p>
      </div>
    </Link>
  )
}

export function WorkflowStrip({
  pendingTransfers,
  openMaintenance,
  pendingDisposalRequests,
}: {
  pendingTransfers: number
  openMaintenance: number
  pendingDisposalRequests: number
}) {
  const items = [
    { label: "Transfers", value: pendingTransfers },
    { label: "Maintenance", value: openMaintenance },
    { label: "Disposal", value: pendingDisposalRequests },
  ]

  return (
    <div className="flex min-h-0 flex-col">
      <div className="px-3.5 pt-3 pb-2">
        <OverviewSectionHead title="Open workflows" />
      </div>
      <div className="grid grid-cols-3 border-t border-border">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={cn(
              "px-3.5 py-2.5",
              index < items.length - 1 && "border-r border-border"
            )}
          >
            <p className="mb-1 text-[10.5px] tracking-wide text-muted-foreground uppercase">
              {item.label}
            </p>
            <p className="font-mono text-[22px] leading-none font-medium text-primary">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AgencyUnitList({
  units,
  limit = 5,
}: {
  units: DashboardStatsDto["byDepartment"]
  limit?: number
}) {
  const rows = useMemo(
    () => [...units].sort((a, b) => b.count - a.count).slice(0, limit),
    [units, limit]
  )
  const max = Math.max(...rows.map((r) => r.count), 1)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <OverviewSectionHead title="By agency unit" className="mb-2 shrink-0" />
      <div className="flex min-h-0 flex-1 flex-col justify-evenly">
        {rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No agency unit data yet.</p>
        ) : (
          rows.map((row) => (
            <div key={row.departmentId} className="border-t border-border py-1 first:border-t-0">
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="truncate text-xs font-medium">{row.departmentName}</span>
                <span className="shrink-0 font-mono text-[11.5px] text-muted-foreground">
                  {row.count}
                </span>
              </div>
              <div className="h-[3px] overflow-hidden rounded-[2px] bg-primary/10">
                <div
                  className="h-full rounded-[2px] bg-primary"
                  style={{ width: `${(row.count / max) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
