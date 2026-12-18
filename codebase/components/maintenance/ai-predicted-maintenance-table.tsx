"use client"

import Link from "next/link"
import { LightningIcon } from "@phosphor-icons/react"

import { StatusPill } from "@/components/data/status-pill"
import { Button } from "@/components/ui/button"
import type { AiMaintenancePrediction } from "@/lib/maintenance/ai-predictions"

export function AiPredictedMaintenanceTable({
  predictions,
  isLoading,
  canApprove,
  onApprove,
  onDismiss,
  pendingAssetId,
}: {
  predictions: AiMaintenancePrediction[]
  isLoading?: boolean
  canApprove: boolean
  onApprove: (prediction: AiMaintenancePrediction) => void
  onDismiss: (prediction: AiMaintenancePrediction) => void
  pendingAssetId?: string | null
}) {
  if (isLoading) {
    return (
      <div className="rounded-sm border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
        Loading predictions…
      </div>
    )
  }

  if (predictions.length === 0) {
    return (
      <div className="rounded-sm border border-dashed bg-card px-4 py-10 text-center">
        <LightningIcon className="mx-auto mb-2 size-5 text-primary" weight="fill" />
        <p className="text-sm font-medium">No pending AI predictions</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Assets flagged by the RUL model will appear here for manual approval.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-sm border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">
              <th className="px-4 py-2.5 text-left">Asset</th>
              <th className="px-4 py-2.5 text-left">Agency unit</th>
              <th className="px-4 py-2.5 text-left">AI assessment</th>
              <th className="px-4 py-2.5 text-left">Est. RUL</th>
              <th className="px-4 py-2.5 text-left">Risk</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {predictions.map((prediction) => {
              const isPending = pendingAssetId === prediction.assetId
              return (
                <tr
                  key={prediction.assetId}
                  className="border-b last:border-0 hover:bg-muted/20"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/assets/${prediction.assetId}`}
                      className="font-medium hover:underline"
                    >
                      {prediction.assetName}
                    </Link>
                    <p className="font-mono text-xs text-muted-foreground">
                      {prediction.assetTag}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {prediction.departmentName ?? "—"}
                  </td>
                  <td className="max-w-[240px] px-4 py-3 text-xs text-muted-foreground">
                    <span className="mb-1 inline-flex items-center gap-1 rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary uppercase">
                      <LightningIcon className="size-2.5" weight="fill" />
                      Predicted
                    </span>
                    <p>{prediction.reason}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {prediction.remainingMonths} mo
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={prediction.riskLevel} />
                  </td>
                  <td className="px-4 py-3">
                    {canApprove ? (
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isPending}
                          onClick={() => onDismiss(prediction)}
                        >
                          Dismiss
                        </Button>
                        <Button
                          size="sm"
                          disabled={isPending}
                          onClick={() => onApprove(prediction)}
                        >
                          Approve
                        </Button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
