export const exampleKeys = {
  all: ["examples"] as const,
  lists: () => [...exampleKeys.all, "list"] as const,
  detail: (id: string) => [...exampleKeys.all, "detail", id] as const,
}

export const healthKeys = {
  all: ["health"] as const,
  status: () => [...healthKeys.all, "status"] as const,
}

export const assetKeys = {
  all: ["assets"] as const,
  lists: (params?: Record<string, unknown>) =>
    [...assetKeys.all, "list", params ?? {}] as const,
  detail: (id: string) => [...assetKeys.all, "detail", id] as const,
  duplicate: (params?: Record<string, unknown>) =>
    [...assetKeys.all, "duplicate", params ?? {}] as const,
}

export const lookupKeys = {
  departments: ["departments"] as const,
  categories: ["categories"] as const,
}

export const dashboardKeys = {
  stats: ["dashboard", "stats"] as const,
  navCounts: ["dashboard", "nav-counts"] as const,
}

export const transferKeys = {
  all: ["transfers"] as const,
  lists: () => [...transferKeys.all, "list"] as const,
  detail: (id: string) => [...transferKeys.all, "detail", id] as const,
  byAsset: (assetId: string) =>
    [...transferKeys.all, "by-asset", assetId] as const,
}

export const maintenanceKeys = {
  all: ["maintenance"] as const,
  lists: () => [...maintenanceKeys.all, "list"] as const,
  detail: (id: string) => [...maintenanceKeys.all, "detail", id] as const,
  byAsset: (assetId: string) =>
    [...maintenanceKeys.all, "by-asset", assetId] as const,
}

export const disposalKeys = {
  all: ["disposal"] as const,
  lists: () => [...disposalKeys.all, "list"] as const,
  detail: (id: string) => [...disposalKeys.all, "detail", id] as const,
}

export const pulseKeys = {
  all: ["pulse"] as const,
  sessions: () => [...pulseKeys.all, "sessions"] as const,
}
