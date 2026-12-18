export const endpoints = {
  health: "health",
  auth: {
    session: "auth/session",
    login: "auth/login",
    logout: "auth/logout",
  },
  examples: {
    list: "examples",
    detail: (id: string) => `examples/${id}`,
  },
  assets: {
    list: "assets",
    detail: (id: string) => `assets/${id}`,
    checkDuplicate: "assets/check-duplicate",
    qr: (id: string) => `assets/${id}/qr`,
  },
  departments: {
    list: "departments",
    detail: (id: string) => `departments/${id}`,
  },
  categories: {
    list: "categories",
  },
  dashboard: {
    stats: "dashboard/stats",
    navCounts: "dashboard/nav-counts",
  },
  transfers: {
    list: "transfers",
    detail: (id: string) => `transfers/${id}`,
    byAsset: (assetId: string) => `transfers/by-asset/${assetId}`,
  },
  maintenance: {
    list: "maintenance",
    detail: (id: string) => `maintenance/${id}`,
    byAsset: (assetId: string) => `maintenance/by-asset/${assetId}`,
  },
  disposal: {
    list: "disposal",
    detail: (id: string) => `disposal/${id}`,
  },
  reports: {
    export: (type: string) => `reports/${type}`,
  },
  users: {
    list: "users",
    detail: (id: string) => `users/${id}`,
  },
  roles: {
    list: "roles",
    detail: (id: string) => `roles/${id}`,
  },
  uploads: {
    list: "uploads",
    detail: (fileId: string) => `uploads/${fileId}`,
  },
  pulse: {
    sessions: "pulse/sessions",
    session: (id: string) => `pulse/sessions/${id}`,
  },
} as const
