/** Next.js cache tags — use with cacheTag() in server/db/cached/*. */
export const cacheTags = {
  examples: "examples",
  example: (id: string) => `example:${id}` as const,
  assets: "assets",
  asset: (id: string) => `asset:${id}` as const,
  departments: "departments",
  roles: "roles",
  categories: "categories",
  dashboard: "dashboard",
  transfers: "transfers",
  maintenance: "maintenance",
  disposal: "disposal",
  navCounts: "nav-counts",
} as const
