"use client"

import { useRouter } from "next/navigation"

import {
  OverviewLink,
  OverviewPanel,
  OverviewSectionHead,
} from "@/components/dashboard/overview-primitives"
import { cn } from "@/lib/utils"
import { formatRelativeDate } from "@/lib/format"

type LedgerAsset = {
  id: string
  name: string
  assetTag: string
  departmentName: string
  status: string
  createdAt: Date | string
}

const STATUS_DOT: Record<string, string> = {
  active: "bg-primary",
  maintenance: "bg-amber-600",
  pending_disposal: "bg-amber-600",
  disposed: "bg-muted-foreground/50",
}

const STATUS_TEXT: Record<string, string> = {
  active: "text-primary",
  maintenance: "text-amber-700",
  pending_disposal: "text-amber-700",
  disposed: "text-muted-foreground",
}

export function RecentAssetsLedger({
  assets,
  isLoading,
}: {
  assets: LedgerAsset[]
  isLoading?: boolean
}) {
  const router = useRouter()

  return (
    <OverviewPanel padClassName="px-3.5 pt-3 pb-1">
      <OverviewSectionHead
        title="Recent assets"
        className="mb-1.5"
        action={
          <OverviewLink href="/dashboard/assets">Full registry →</OverviewLink>
        }
      />

      {isLoading ? (
        <p className="py-3 text-xs text-muted-foreground">Loading…</p>
      ) : assets.length === 0 ? (
        <p className="py-3 text-xs text-muted-foreground">No assets registered yet.</p>
      ) : (
        <div>
          {assets.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => router.push(`/dashboard/assets/${asset.id}`)}
              className="grid w-full grid-cols-[110px_minmax(0,1fr)_120px_80px] items-center gap-3 border-t border-border py-2 text-left first:border-t-0 hover:bg-primary/5"
            >
              <span className="font-mono text-[11px] text-muted-foreground">
                {asset.assetTag}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{asset.name}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {asset.departmentName}
                </p>
              </div>
              <LedgerStatusPill status={asset.status} />
              <span className="text-right text-[11px] text-muted-foreground">
                {formatRelativeDate(asset.createdAt)}
              </span>
            </button>
          ))}
        </div>
      )}
    </OverviewPanel>
  )
}

function LedgerStatusPill({ status }: { status: string }) {
  const label = status.replace(/_/g, " ")
  const dot = STATUS_DOT[status] ?? "bg-muted-foreground"
  const text = STATUS_TEXT[status] ?? "text-muted-foreground"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-medium capitalize",
        text
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  )
}
