"use client"

import { useState } from "react"

import { AnalyticsStrip } from "@/components/data/analytics-strip"
import {
  AgencyUnitList,
  PredictiveMaintenanceList,
  RegistryStatusRing,
  WorkflowStrip,
} from "@/components/dashboard/dashboard-charts"
import { DashboardAiPanel } from "@/components/dashboard/dashboard-ai-prompt"
import { DashboardQuickActions } from "@/components/dashboard/dashboard-quick-actions"
import { OverviewPanel } from "@/components/dashboard/overview-primitives"
import { RecentAssetsLedger } from "@/components/dashboard/recent-assets-ledger"
import { useAssets } from "@/hooks/queries/use-assets"
import { useDashboardStats } from "@/hooks/queries/use-dashboard"

import { RegisterAssetModal } from "../assets/register-asset-modal"

const RECENT_LIMIT = 3

export function DashboardPageClient() {
  const [registerOpen, setRegisterOpen] = useState(false)
  const { data: stats, isLoading } = useDashboardStats()
  const { data: assetsResult } = useAssets({ limit: 100 })

  const recentAssets = (stats?.recentAssets ?? []).slice(0, RECENT_LIMIT)
  const assets = assetsResult?.data ?? []

  return (
    <>
      <div className="flex h-full min-h-0 flex-col gap-3.5 overflow-hidden px-6 py-4">
        <AnalyticsStrip
          compact
          metrics={[
            {
              label: "Total assets",
              value: isLoading ? "—" : (stats?.totalAssets ?? 0),
              hint: `${stats?.departmentCount ?? 0} agency units`,
            },
            {
              label: "Maintenance",
              value: isLoading ? "—" : (stats?.underMaintenance ?? 0),
              hint: "Active repairs",
              tone: "warning",
            },
            {
              label: "Disposal",
              value: isLoading ? "—" : (stats?.pendingDisposal ?? 0),
              hint: "Pending auth",
              tone: "warning",
            },
            {
              label: "Workflows",
              value: isLoading
                ? "—"
                : (stats?.pendingTransfers ?? 0) + (stats?.openMaintenance ?? 0),
              hint: "Transfers & jobs",
              tone: "danger",
            },
          ]}
        />

        <div className="grid min-h-0 flex-1 grid-cols-[360px_minmax(0,1fr)] gap-4 overflow-hidden">
          <div className="flex min-h-0 flex-col gap-3.5 overflow-hidden">
            <DashboardAiPanel />

            <OverviewPanel className="shrink-0">
              {stats ? (
                <RegistryStatusRing stats={stats} />
              ) : (
                <p className="text-xs text-muted-foreground">Loading…</p>
              )}
            </OverviewPanel>

            <OverviewPanel className="min-h-0 flex-1">
              <PredictiveMaintenanceList assets={assets} />
            </OverviewPanel>
          </div>

          <div className="flex min-h-0 flex-col gap-3.5 overflow-hidden">
            <DashboardQuickActions onRegister={() => setRegisterOpen(true)} />

            <RecentAssetsLedger assets={recentAssets} isLoading={isLoading} />

            <OverviewPanel padClassName="p-0">
              <WorkflowStrip
                pendingTransfers={stats?.pendingTransfers ?? 0}
                openMaintenance={stats?.openMaintenance ?? 0}
                pendingDisposalRequests={stats?.pendingDisposalRequests ?? 0}
              />
            </OverviewPanel>

            <OverviewPanel className="min-h-0 flex-1">
              <AgencyUnitList units={stats?.byDepartment ?? []} limit={5} />
            </OverviewPanel>
          </div>
        </div>
      </div>

      <RegisterAssetModal open={registerOpen} onOpenChange={setRegisterOpen} />
    </>
  )
}
