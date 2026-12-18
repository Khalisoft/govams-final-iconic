import {
  computeAssetRisk,
  computeProcurementRecommendation,
  generateStructuredChatResponse,
  type StructuredChatResponse,
} from "@/lib/ai/dummy"
import type { CommandCenterChatMessage } from "@/hooks/use-command-center-chat"

export type PulseAssetInput = {
  id: string
  name: string
  assetTag: string
  custodianName: string
  departmentId?: string
  departmentName?: string | null
  location: string | null
  status: string
  procurementDate?: Date | string | null
  expectedLifeYears?: number
  monetaryValue?: string | number | null
}

export type PulseAsset = {
  id: string
  name: string
  assetTag: string
  custodianName: string
  departmentName: string | null
  location: string | null
  status: string
  procurementDate?: Date | string | null
  expectedLifeYears?: number
  monetaryValue: number
}

export type PulseContext = {
  assets: PulseAsset[]
  departmentStats: Array<{ departmentName: string; count: number }>
}

export const PULSE_WELCOME_MESSAGE: CommandCenterChatMessage = {
  id: "demo-welcome",
  role: "assistant",
  content:
    "Welcome to AMS Pulse. Ask about asset location, custodians, maintenance status, registry-wide risk, or use a suggested prompt below.",
  structured: {
    responseType: "text",
    text: "Welcome to AMS Pulse. Ask about asset location, custodians, maintenance status, registry-wide risk, or use a suggested prompt below.",
  },
}

function normalizeQuery(query: string) {
  return query.trim().toLowerCase().replace(/\s+/g, " ")
}

function toPulseAsset(asset: PulseAssetInput): PulseAsset {
  const raw = asset.monetaryValue
  const monetaryValue =
    typeof raw === "number"
      ? raw
      : raw
        ? Number.parseFloat(String(raw)) || 0
        : 0

  return {
    id: asset.id,
    name: asset.name,
    assetTag: asset.assetTag,
    custodianName: asset.custodianName,
    departmentName: asset.departmentName ?? null,
    location: asset.location,
    status: asset.status,
    procurementDate: asset.procurementDate,
    expectedLifeYears: asset.expectedLifeYears,
    monetaryValue,
  }
}

export function buildDepartmentStats(assets: PulseAsset[]) {
  return Object.values(
    assets.reduce<Record<string, { departmentName: string; count: number }>>(
      (acc, asset) => {
        const key = asset.departmentName ?? "Unassigned"
        if (!acc[key]) acc[key] = { departmentName: key, count: 0 }
        acc[key].count += 1
        return acc
      },
      {}
    )
  )
}

export function buildPulseContext(assetsInput: PulseAssetInput[]): PulseContext {
  const assets = assetsInput.map(toPulseAsset)
  return {
    assets,
    departmentStats: buildDepartmentStats(assets),
  }
}

function generators(ctx: PulseContext) {
  return ctx.assets.filter((a) => a.name.toLowerCase().includes("generator"))
}

export function pickPrimaryGenerator(ctx: PulseContext): PulseAsset | null {
  const list = generators(ctx)
  if (list.length === 0) return ctx.assets[0] ?? null
  return (
    list.find((a) => /\d/.test(a.name)) ??
    list.sort((a, b) => a.name.localeCompare(b.name))[0]
  )
}

export function pickMaintenanceAssets(ctx: PulseContext) {
  const maintenance = ctx.assets.filter((a) => a.status.includes("maintenance"))
  return maintenance.length > 0 ? maintenance : ctx.assets.slice(0, 7)
}

export function pickFinanceAssets(ctx: PulseContext) {
  const finance = ctx.assets.filter((a) =>
    a.departmentName?.toLowerCase().includes("finance")
  )
  if (finance.length === 0) return ctx.assets.slice(0, 3)
  return [...finance].sort((a, b) => b.monetaryValue - a.monetaryValue).slice(0, 5)
}

export function pickHighRiskAssets(ctx: PulseContext) {
  const high = ctx.assets.filter((asset) => {
    const risk = computeAssetRisk({
      procurementDate: asset.procurementDate ?? null,
      expectedLifeYears: asset.expectedLifeYears ?? 5,
    })
    return risk.level === "high"
  })
  return high.length > 0 ? high : ctx.assets.slice(0, 5)
}

export function pickDisposalCandidates(ctx: PulseContext) {
  const candidates = ctx.assets.filter((asset) => {
    const risk = computeAssetRisk({
      procurementDate: asset.procurementDate ?? null,
      expectedLifeYears: asset.expectedLifeYears ?? 5,
    })
    if (risk.level === "high") return true
    const rec = computeProcurementRecommendation({
      monetaryValue: asset.monetaryValue,
      maintenanceTotal: asset.monetaryValue * 0.15,
      maintenanceCount: 3,
    })
    return rec.action === "replace"
  })
  return candidates.length > 0 ? candidates.slice(0, 5) : pickHighRiskAssets(ctx)
}

function pickFlagshipAsset(ctx: PulseContext): PulseAsset | null {
  const laptop = ctx.assets.find((a) =>
    a.name.toLowerCase().includes("elitebook")
  )
  if (laptop) return laptop
  return pickPrimaryGenerator(ctx) ?? ctx.assets[0] ?? null
}

function pickMaintenanceLogTarget(ctx: PulseContext): PulseAsset | null {
  const inMaintenance = ctx.assets.find((a) => a.status.includes("maintenance"))
  return inMaintenance ?? ctx.assets[0] ?? null
}

type PulseScenario = {
  id: string
  label: string
  includeInQuickPrompts: boolean
  buildQuery: (ctx: PulseContext) => string
  matches: (query: string, ctx: PulseContext) => PulseAsset[]
  matchQuery: (normalized: string) => boolean
}

const PULSE_SCENARIOS: PulseScenario[] = [
  {
    id: "locate_asset",
    label: "Locate asset",
    includeInQuickPrompts: true,
    buildQuery: (ctx) => {
      const gen = pickPrimaryGenerator(ctx)
      return gen ? `Where is ${gen.name}?` : "Where is the primary generator?"
    },
    matchQuery: (n) =>
      (n.includes("where") && n.includes("generator") && /\d/.test(n)) ||
      (n.startsWith("where is ") && !n.includes("the generator")),
    matches: (query, ctx) => {
      const n = normalizeQuery(query)
      const gen = pickPrimaryGenerator(ctx)
      if (gen && (n.includes(gen.name.toLowerCase()) || /\d/.test(n))) {
        return [gen]
      }
      const byName = ctx.assets.find((a) =>
        n.includes(a.name.toLowerCase())
      )
      return byName ? [byName] : gen ? [gen] : ctx.assets.slice(0, 1)
    },
  },
  {
    id: "under_maintenance",
    label: "Under maintenance",
    includeInQuickPrompts: true,
    buildQuery: () => "List assets under maintenance",
    matchQuery: (n) =>
      n.includes("under maintenance") ||
      (n.includes("list") && n.includes("maintenance") && !n.includes("log")),
    matches: (_query, ctx) => pickMaintenanceAssets(ctx),
  },
  {
    id: "disposal_review",
    label: "Disposal review",
    includeInQuickPrompts: true,
    buildQuery: () => "Which assets need disposal review?",
    matchQuery: (n) =>
      n.includes("disposal") ||
      n.includes("due for replacement") ||
      n.includes("replacement"),
    matches: (_query, ctx) => pickDisposalCandidates(ctx),
  },
  {
    id: "finance_assets",
    label: "Finance assets",
    includeInQuickPrompts: true,
    buildQuery: () => "Show high-value assets in Finance",
    matchQuery: (n) =>
      (n.includes("finance") || n.includes("high-value")) &&
      !n.includes("high-risk assets across"),
    matches: (_query, ctx) => pickFinanceAssets(ctx),
  },
  {
    id: "high_risk",
    label: "High-risk assets",
    includeInQuickPrompts: true,
    buildQuery: () => "High-risk assets across all agency units",
    matchQuery: (n) =>
      n.includes("high-risk") ||
      n.includes("high risk") ||
      (n.includes("risk") && n.includes("across")),
    matches: (_query, ctx) => pickHighRiskAssets(ctx),
  },
  {
    id: "top_department",
    label: "Top department",
    includeInQuickPrompts: true,
    buildQuery: () => "Which department holds the most assets?",
    matchQuery: (n) =>
      n.includes("which department") ||
      n.includes("most assets") ||
      n.includes("department holds"),
    matches: (_query, ctx) => ctx.assets,
  },
  {
    id: "custodian",
    label: "Custodian",
    includeInQuickPrompts: true,
    buildQuery: (ctx) => {
      const asset = pickFlagshipAsset(ctx)
      return asset
        ? `Who is the custodian of ${asset.assetTag}?`
        : "Who is the custodian of this asset?"
    },
    matchQuery: (n) =>
      n.includes("custodian of") ||
      (n.includes("who") && n.includes("custodian")),
    matches: (query, ctx) => {
      const n = normalizeQuery(query)
      const byTag = ctx.assets.find((a) =>
        n.includes(a.assetTag.toLowerCase())
      )
      const asset = byTag ?? pickFlagshipAsset(ctx)
      return asset ? [asset] : ctx.assets.slice(0, 1)
    },
  },
  {
    id: "log_maintenance",
    label: "Log maintenance",
    includeInQuickPrompts: true,
    buildQuery: (ctx) => {
      const asset = pickMaintenanceLogTarget(ctx)
      return asset
        ? `Log a maintenance request for ${asset.assetTag}`
        : "Log a maintenance request"
    },
    matchQuery: (n) =>
      (n.includes("log") || n.includes("create")) && n.includes("maintenance"),
    matches: (query, ctx) => {
      const n = normalizeQuery(query)
      const byTag = ctx.assets.find((a) =>
        n.includes(a.assetTag.toLowerCase())
      )
      const asset = byTag ?? pickMaintenanceLogTarget(ctx)
      return asset ? [asset] : ctx.assets.slice(0, 1)
    },
  },
  {
    id: "ambiguous_generator",
    label: "Ambiguous generator",
    includeInQuickPrompts: false,
    buildQuery: () => "Where is the generator?",
    matchQuery: (n) =>
      n === "where is the generator?" ||
      (n.includes("where") &&
        n.includes("the generator") &&
        !/\d/.test(n)),
    matches: (_query, ctx) => {
      const gens = generators(ctx)
      if (gens.length >= 2) return gens.slice(0, 5)
      if (gens.length === 1) return gens
      return ctx.assets.slice(0, 3)
    },
  },
  {
    id: "out_of_scope",
    label: "Out of scope",
    includeInQuickPrompts: false,
    buildQuery: () => "Approve my leave request for next week",
    matchQuery: (n) =>
      n.includes("leave request") ||
      n.includes("leave for") ||
      n.includes("approve my leave"),
    matches: () => [],
  },
]

export function matchPulseScenario(
  query: string,
  ctx: PulseContext
): PulseScenario | null {
  const normalized = normalizeQuery(query)

  for (const scenario of PULSE_SCENARIOS) {
    if (scenario.matchQuery(normalized)) return scenario
  }

  for (const scenario of PULSE_SCENARIOS) {
    const built = normalizeQuery(scenario.buildQuery(ctx))
    if (built === normalized) return scenario
  }

  return null
}

function fallbackMatches(query: string, ctx: PulseContext): PulseAsset[] {
  const haystackTerms = normalizeQuery(query).split(/\s+/).filter(Boolean)
  if (haystackTerms.length === 0) return []

  const matched = ctx.assets.filter((asset) => {
    const haystack =
      `${asset.name} ${asset.assetTag} ${asset.custodianName} ${asset.departmentName ?? ""}`.toLowerCase()
    return haystackTerms.some((term) => haystack.includes(term))
  })

  return matched.length > 0 ? matched : ctx.assets.slice(0, 1)
}

function toResponseAsset(asset: PulseAsset) {
  return {
    id: asset.id,
    name: asset.name,
    assetTag: asset.assetTag,
    custodianName: asset.custodianName,
    departmentName: asset.departmentName,
    location: asset.location,
    status: asset.status,
    procurementDate: asset.procurementDate,
    expectedLifeYears: asset.expectedLifeYears,
  }
}

export function resolvePulseResponse(
  query: string,
  ctx: PulseContext
): { structured: StructuredChatResponse; displayQuery: string } {
  const scenario = matchPulseScenario(query, ctx)
  const displayQuery = scenario ? scenario.buildQuery(ctx) : query.trim()
  const matches = scenario
    ? scenario.matches(query, ctx)
    : fallbackMatches(query, ctx)

  const structured = generateStructuredChatResponse(
    displayQuery,
    matches.map(toResponseAsset),
    ctx.assets.length,
    ctx.departmentStats
  )

  return { structured, displayQuery }
}

export function getPulseQuickPrompts(ctx: PulseContext) {
  return PULSE_SCENARIOS.filter((s) => s.includeInQuickPrompts).map(
    (scenario) => ({
      label: scenario.label,
      query: scenario.buildQuery(ctx),
    })
  )
}

export function buildPulseDemoTranscript(
  ctx: PulseContext
): CommandCenterChatMessage[] {
  if (ctx.assets.length === 0) {
    return [PULSE_WELCOME_MESSAGE]
  }

  const exchanges = PULSE_SCENARIOS.flatMap((scenario, index) => {
    const displayQuery = scenario.buildQuery(ctx)
    const { structured } = resolvePulseResponse(displayQuery, ctx)
    return [
      {
        id: `demo-${index}-user`,
        role: "user" as const,
        content: displayQuery,
      },
      {
        id: `demo-${index}-assistant`,
        role: "assistant" as const,
        content: structured.text,
        structured,
      },
    ]
  })

  return [PULSE_WELCOME_MESSAGE, ...exchanges]
}
