import { z } from "zod"

export const dashboardStatsSchema = z.object({
  totalAssets: z.number(),
  activeAssets: z.number(),
  underMaintenance: z.number(),
  pendingDisposal: z.number(),
  disposed: z.number(),
  departmentCount: z.number(),
  pendingTransfers: z.number(),
  openMaintenance: z.number(),
  pendingDisposalRequests: z.number(),
  byDepartment: z.array(
    z.object({
      departmentId: z.string(),
      departmentName: z.string(),
      count: z.number(),
    })
  ),
  recentAssets: z.array(
    z.object({
      id: z.string(),
      assetTag: z.string(),
      name: z.string(),
      departmentName: z.string(),
      status: z.string(),
      createdAt: z.coerce.date(),
    })
  ),
})

export type DashboardStatsDto = z.infer<typeof dashboardStatsSchema>
