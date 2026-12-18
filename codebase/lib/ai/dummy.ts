import type { AssetWithRelationsDto } from "@/lib/validators/assets"
import { coerceDate } from "@/lib/format"

export type RiskLevel = "low" | "medium" | "high"

export function computeAssetRisk(input: {
  procurementDate: Date | string | null
  expectedLifeYears: number
  maintenanceCount?: number
}): { level: RiskLevel; remainingMonths: number; confidence: "demo" } {
  const procurementDate = coerceDate(input.procurementDate)
  if (!procurementDate) {
    return { level: "medium", remainingMonths: 24, confidence: "demo" }
  }

  const ageYears =
    (Date.now() - procurementDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
  const remainingYears = Math.max(0, input.expectedLifeYears - ageYears)
  const maintenancePenalty = (input.maintenanceCount ?? 0) * 0.15
  const adjustedRemaining = Math.max(0, remainingYears - maintenancePenalty)
  const remainingMonths = Math.round(adjustedRemaining * 12)

  let level: RiskLevel = "low"
  if (adjustedRemaining < 1 || (input.maintenanceCount ?? 0) >= 4) {
    level = "high"
  } else if (adjustedRemaining < 2) {
    level = "medium"
  }

  return { level, remainingMonths, confidence: "demo" }
}

export function computeProcurementRecommendation(input: {
  monetaryValue: number
  maintenanceTotal: number
  maintenanceCount: number
}): { action: "repair" | "replace"; reason: string; confidence: "demo" } {
  const ratio =
    input.monetaryValue > 0
      ? input.maintenanceTotal / input.monetaryValue
      : 0

  if (ratio > 0.4 || input.maintenanceCount >= 5) {
    return {
      action: "replace",
      reason: `Cumulative maintenance (₦${input.maintenanceTotal.toLocaleString()}) exceeds 40% of asset value.`,
      confidence: "demo",
    }
  }

  return {
    action: "repair",
    reason: "Maintenance costs remain below replacement threshold.",
    confidence: "demo",
  }
}

export function generateDummyChatResponse(
  query: string,
  assets: Array<{
    name: string
    assetTag: string
    custodianName: string
    departmentName: string | null
    location: string | null
    status: string
  }>
): string {
  const normalized = query.toLowerCase()

  if (assets.length === 0) {
    return "I could not find a matching asset in the register. Try searching by asset name, tag, or custodian."
  }

  const asset = assets[0]

  if (normalized.includes("where")) {
    return `**${asset.name}** (${asset.assetTag})\n- Agency unit: ${asset.departmentName ?? "Unknown"}\n- Location: ${asset.location ?? "Not recorded"}\n- Custodian: ${asset.custodianName}`
  }

  if (normalized.includes("custodian") || normalized.includes("who")) {
    return `**${asset.name}** is held by **${asset.custodianName}** in ${asset.departmentName ?? "an unassigned agency unit"}.`
  }

  if (normalized.includes("status") || normalized.includes("maintenance")) {
    return `**${asset.name}** is currently **${asset.status.replace("_", " ")}**.`
  }

  return `**${asset.name}** (${asset.assetTag})\n- Agency unit: ${asset.departmentName ?? "Unknown"}\n- Custodian: ${asset.custodianName}\n- Status: ${asset.status}\n- Location: ${asset.location ?? "Not recorded"}`
}

export type ChatAssetCard = {
  assetId?: string
  name: string
  assetTag: string
  departmentName: string | null
  custodianName: string
  location?: string | null
  status?: string
  lastMaintenance?: string
  riskLevel?: RiskLevel
}

export type ChatResponseType =
  | "text"
  | "location"
  | "list"
  | "aggregate"
  | "ranked"
  | "action"
  | "clarification"
  | "out_of_scope"

export type StructuredChatResponse = {
  text: string
  responseType?: ChatResponseType
  assetCard?: ChatAssetCard
  assetList?: ChatAssetCard[]
  summary?: Array<{ label: string; value: string }>
  listHeader?: { title: string; count: number }
  aggregate?: { value: string | number; label: string; detail: string }
  rankedList?: Array<{ rank: number; label: string; value: number; max: number }>
  confirmation?: {
    title: string
    fields: Array<{ label: string; value: string }>
    footer?: string
    linkLabel?: string
  }
  clarificationOptions?: Array<{ label: string; tag: string; query: string }>
  cta?: {
    label: string
    href?: string
    variant: "link" | "solid" | "ghost"
  }
}

export const RESPONSE_TYPE_LABELS: Record<ChatResponseType, string> = {
  text: "Text answer",
  location: "Location lookup",
  list: "Structured list",
  aggregate: "Aggregate answer",
  ranked: "Ranked list",
  action: "Action confirmed",
  clarification: "Clarification needed",
  out_of_scope: "Out of scope",
}

function toAssetCard(
  asset: {
    id?: string
    name: string
    assetTag: string
    custodianName: string
    departmentName: string | null
    location: string | null
    status: string
    procurementDate?: Date | string | null
    expectedLifeYears?: number
  },
  options?: { compact?: boolean }
): ChatAssetCard {
  const risk = computeAssetRisk({
    procurementDate: asset.procurementDate ?? null,
    expectedLifeYears: asset.expectedLifeYears ?? 5,
  })

  return {
    assetId: asset.id,
    name: asset.name,
    assetTag: asset.assetTag,
    departmentName: asset.departmentName,
    custodianName: asset.custodianName,
    location: options?.compact ? undefined : asset.location,
    status: options?.compact ? undefined : asset.status,
    lastMaintenance: options?.compact ? undefined : "2 weeks ago",
    riskLevel: risk.level,
  }
}

function isListQuery(normalized: string) {
  return (
    normalized.includes("list") ||
    normalized.includes("show") ||
    normalized.includes("which") ||
    normalized.includes("high-risk") ||
    normalized.includes("high risk") ||
    normalized.includes("under maintenance") ||
    normalized.includes("disposal") ||
    normalized.includes("due for replacement") ||
    normalized.includes("across") ||
    normalized.includes("all units") ||
    normalized.includes("all departments")
  )
}

function isSummaryQuery(normalized: string) {
  return (
    normalized.includes("summarize") ||
    normalized.includes("summary") ||
    normalized.includes("cost") ||
    normalized.includes("quarter") ||
    normalized.includes("how many") ||
    normalized.includes("total")
  )
}

function isAssetLookupQuery(normalized: string) {
  return (
    normalized.includes("where") ||
    normalized.includes("locate") ||
    normalized.includes("find") ||
    normalized.includes("custodian") ||
    normalized.includes("who holds") ||
    normalized.includes("who is") ||
    normalized.includes("status of") ||
    normalized.includes("generator") ||
    normalized.includes("asset tag")
  )
}

function isOutOfScopeQuery(normalized: string) {
  return (
    normalized.includes("leave request") ||
    normalized.includes("leave for") ||
    normalized.includes("my leave") ||
    normalized.includes("salary") ||
    normalized.includes("payroll") ||
    normalized.includes("approve my")
  )
}

function isActionQuery(normalized: string) {
  return (
    (normalized.includes("log") || normalized.includes("create")) &&
    normalized.includes("maintenance")
  )
}

function isRankedQuery(normalized: string) {
  return (
    normalized.includes("which department") ||
    normalized.includes("most assets") ||
    normalized.includes("department holds") ||
    normalized.includes("agency breakdown")
  )
}

function isClarificationQuery(normalized: string, matches: unknown[]) {
  return (
    matches.length > 1 &&
    (normalized.includes("the generator") ||
      normalized === "where is the generator?" ||
      (normalized.includes("generator") && !/\d/.test(normalized)))
  )
}

function riskPercent(level: RiskLevel) {
  if (level === "high") return "78%"
  if (level === "medium") return "64%"
  return "42%"
}

export function generateStructuredChatResponse(
  query: string,
  matches: Array<{
    id?: string
    name: string
    assetTag: string
    custodianName: string
    departmentName: string | null
    location: string | null
    status: string
    procurementDate?: Date | string | null
    expectedLifeYears?: number
  }>,
  totalAssetCount = 0,
  departmentStats: Array<{ departmentName: string; count: number }> = []
): StructuredChatResponse {
  const normalized = query.toLowerCase()

  if (isOutOfScopeQuery(normalized)) {
    return {
      responseType: "out_of_scope",
      text: "That's outside what I can help with here — I only handle asset records, maintenance, and transfers within GovAMS. Try asking about an asset instead.",
      cta: {
        label: "Browse asset registry",
        href: "/dashboard/assets",
        variant: "ghost",
      },
    }
  }

  if (matches.length === 0) {
    if (isSummaryQuery(normalized)) {
      return {
        responseType: "aggregate",
        text: "Here is a snapshot of the current asset registry based on available records.",
        aggregate: {
          value: totalAssetCount,
          label: "Assets in registry",
          detail: "No matching records for this filter",
        },
      }
    }
    return {
      responseType: "text",
      text: "I could not find a matching asset in the register. Try searching by asset name, tag, custodian, or agency unit.",
    }
  }

  if (isActionQuery(normalized)) {
    const asset = matches[0]
    const ref = `MR-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100).padStart(3, "0")}`
    return {
      responseType: "action",
      text: "Maintenance request logged.",
      confirmation: {
        title: "Maintenance request logged",
        fields: [
          { label: "Asset", value: asset.assetTag },
          { label: "Reference", value: ref },
          { label: "Priority", value: "High" },
          {
            label: "Logged",
            value: new Intl.DateTimeFormat("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date()),
          },
        ],
        footer: `Assigned to ${asset.custodianName}`,
        linkLabel: "Track this request",
      },
    }
  }

  if (isClarificationQuery(normalized, matches)) {
    return {
      responseType: "clarification",
      text: `I found ${matches.length} assets matching "generator." Which one did you mean?`,
      clarificationOptions: matches.slice(0, 5).map((asset) => ({
        label: `${asset.name} — ${asset.departmentName ?? "Unassigned"}`,
        tag: asset.assetTag,
        query: `Where is ${asset.assetTag}?`,
      })),
    }
  }

  if (isRankedQuery(normalized) && departmentStats.length > 0) {
    const sorted = [...departmentStats].sort((a, b) => b.count - a.count)
    const max = sorted[0]?.count ?? 1
    return {
      responseType: "ranked",
      text: "Holdings are spread across agency units — top departments by asset count.",
      rankedList: sorted.slice(0, 6).map((dept, index) => ({
        rank: index + 1,
        label: dept.departmentName,
        value: dept.count,
        max,
      })),
      cta: {
        label: "Open full agency breakdown",
        href: "/dashboard/reports",
        variant: "ghost",
      },
    }
  }

  if (isSummaryQuery(normalized)) {
    const maintenanceCount = matches.filter((a) =>
      a.status.includes("maintenance")
    ).length
    const deptBreakdown = Object.entries(
      matches.reduce<Record<string, number>>((acc, asset) => {
        const key = asset.departmentName ?? "Unassigned"
        acc[key] = (acc[key] ?? 0) + 1
        return acc
      }, {})
    )
      .slice(0, 3)
      .map(([name, count]) => `${name} (${count})`)
      .join(" · ")

    return {
      responseType: "aggregate",
      text: `${maintenanceCount || matches.length} asset${maintenanceCount === 1 ? "" : "s"} match your query across ${new Set(matches.map((a) => a.departmentName).filter(Boolean)).size} department${new Set(matches.map((a) => a.departmentName).filter(Boolean)).size === 1 ? "" : "s"}.`,
      aggregate: {
        value: maintenanceCount || matches.length,
        label: normalized.includes("maintenance")
          ? "Under maintenance"
          : "Matching assets",
        detail: deptBreakdown || "Across all agency units",
      },
      cta: normalized.includes("maintenance")
        ? {
            label: "View maintenance queue",
            href: "/dashboard/maintenance",
            variant: "link",
          }
        : undefined,
    }
  }

  if (isListQuery(normalized) || matches.length > 1) {
    const list = matches.slice(0, 5).map((a) => toAssetCard(a, { compact: true }))
    const extra = matches.length > 5 ? matches.length - 5 : 0
    const dept =
      matches[0]?.departmentName ??
      (normalized.includes("finance") ? "Finance" : "matching scope")

    return {
      responseType: "list",
      text:
        extra > 0
          ? `Found ${matches.length} matching assets. Showing the first ${list.length}.`
          : `${matches.length} asset${matches.length === 1 ? "" : "s"} in ${dept} match your query.`,
      assetList: list,
      listHeader: {
        title: normalized.includes("risk")
          ? `High-risk · ${dept}`
          : `Results · ${dept}`,
        count: matches.length,
      },
      cta:
        normalized.includes("risk") || normalized.includes("inspection")
          ? {
              label: "Schedule inspection for both",
              variant: "solid",
            }
          : undefined,
    }
  }

  if (isAssetLookupQuery(normalized) || matches.length === 1) {
    const asset = matches[0]
    let intro = `${asset.name} is recorded in the asset registry.`
    if (normalized.includes("where")) {
      intro = `Found it — currently assigned to ${asset.departmentName ?? "an unassigned agency unit"}.`
    } else if (normalized.includes("custodian") || normalized.includes("who")) {
      intro = `${asset.name} is held by ${asset.custodianName}.`
    } else if (normalized.includes("status") || normalized.includes("maintenance")) {
      intro = `${asset.name} is currently ${asset.status.replace(/_/g, " ")}.`
    }

    return {
      responseType: normalized.includes("where") ? "location" : "text",
      text: intro,
      assetCard: toAssetCard(asset),
    }
  }

  return {
    responseType: "text",
    text: generateDummyChatResponse(query, matches),
    assetCard: toAssetCard(matches[0]),
  }
}

export function getListRowRisk(card: ChatAssetCard) {
  return riskPercent(card.riskLevel ?? "medium")
}

export function getDummyAlerts(
  assets: AssetWithRelationsDto[]
): Array<{
  id: string
  assetTag: string
  title: string
  detail: string
  severity: RiskLevel
}> {
  return assets
    .map((asset) => ({
      asset,
      risk: computeAssetRisk({
        procurementDate: asset.procurementDate,
        expectedLifeYears: asset.expectedLifeYears ?? 5,
      }),
    }))
    .filter(({ risk }) => risk.level !== "low")
    .slice(0, 5)
    .map(({ asset, risk }) => ({
      id: asset.id,
      assetTag: asset.assetTag,
      title:
        risk.level === "high"
          ? `${asset.assetTag} — failure probability ${riskPercent(risk.level)}`
          : `${asset.assetTag} — remaining life ${risk.remainingMonths * 30} days`,
      detail: `${asset.departmentName ?? "Unassigned"} · ${risk.level === "high" ? "overdue inspection" : "schedule service"}`,
      severity: risk.level,
    }))
}

export function getDummyRecommendations(
  assets: AssetWithRelationsDto[]
): Array<{
  id: string
  assetTag: string
  title: string
  action: string
  detail: string
}> {
  return assets.slice(0, 4).map((asset) => {
    const rec = computeProcurementRecommendation({
      monetaryValue: Number(asset.monetaryValue),
      maintenanceTotal: Number(asset.monetaryValue) * 0.15,
      maintenanceCount: 2,
    })
    const isInspection = rec.action === "repair"
    return {
      id: asset.id,
      assetTag: asset.assetTag,
      title: isInspection
        ? `Schedule inspection — ${asset.assetTag}`
        : `Approve disposal — ${asset.assetTag}`,
      action: rec.action === "replace" ? "Replace" : "Repair",
      detail: isInspection
        ? "Model recommends inspection within 9 days to avoid unplanned downtime."
        : "Pending 14 days · below replacement threshold, cleared for disposal.",
    }
  })
}
