import { computeAssetRisk, type RiskLevel } from "@/lib/ai/dummy"
import type { AssetWithRelationsDto } from "@/lib/validators/assets"
import type { MaintenanceWithRelationsDto } from "@/lib/validators/maintenance"

export const AI_MAINTENANCE_HANDLED_KEY = "govams-ai-maintenance-handled"

export type AiMaintenancePrediction = {
  assetId: string
  assetTag: string
  assetName: string
  departmentName: string | null
  riskLevel: RiskLevel
  remainingMonths: number
  reason: string
}

export function loadHandledAiMaintenanceIds(): Set<string> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = localStorage.getItem(AI_MAINTENANCE_HANDLED_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

export function saveHandledAiMaintenanceIds(ids: Set<string>) {
  localStorage.setItem(
    AI_MAINTENANCE_HANDLED_KEY,
    JSON.stringify([...ids])
  )
}

export function getAiMaintenancePredictions(
  assets: AssetWithRelationsDto[],
  requests: MaintenanceWithRelationsDto[],
  handledIds: Set<string>
): AiMaintenancePrediction[] {
  const openAssetIds = new Set(
    requests
      .filter(
        (request) =>
          request.status === "open" || request.status === "in_progress"
      )
      .map((request) => request.assetId)
  )

  return assets
    .filter(
      (asset) =>
        !openAssetIds.has(asset.id) &&
        !handledIds.has(asset.id) &&
        asset.status !== "disposed" &&
        asset.status !== "pending_disposal"
    )
    .map((asset) => {
      const risk = computeAssetRisk({
        procurementDate: asset.procurementDate,
        expectedLifeYears: asset.expectedLifeYears ?? 5,
      })

      const reason =
        risk.level === "high"
          ? `High failure risk · ~${risk.remainingMonths} months RUL remaining`
          : `Elevated wear · ~${risk.remainingMonths} months RUL remaining`

      return {
        assetId: asset.id,
        assetTag: asset.assetTag,
        assetName: asset.name,
        departmentName: asset.departmentName ?? null,
        riskLevel: risk.level,
        remainingMonths: risk.remainingMonths,
        reason,
      }
    })
    .filter(
      (item) =>
        item.riskLevel === "high" ||
        (item.riskLevel === "medium" && item.remainingMonths <= 18)
    )
    .sort((a, b) => a.remainingMonths - b.remainingMonths)
}

export function priorityForPrediction(
  level: RiskLevel
): "low" | "medium" | "high" | "critical" {
  if (level === "high") return "high"
  if (level === "medium") return "medium"
  return "low"
}
