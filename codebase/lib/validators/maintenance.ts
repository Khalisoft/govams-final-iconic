import { z } from "zod"

import { idSchema } from "@/lib/id"

export const maintenanceStatusSchema = z.enum([
  "open",
  "in_progress",
  "completed",
  "cancelled",
])

export const maintenancePrioritySchema = z.enum([
  "low",
  "medium",
  "high",
  "critical",
])

export const createMaintenanceSchema = z.object({
  assetId: idSchema,
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(1000),
  priority: maintenancePrioritySchema.default("medium"),
})

export const updateMaintenanceSchema = z.object({
  status: maintenanceStatusSchema.optional(),
  assignedTo: z.string().optional(),
  cost: z.coerce.number().min(0).optional(),
})

export const maintenanceWithRelationsSchema = z.object({
  id: idSchema,
  assetId: idSchema,
  assetName: z.string(),
  assetTag: z.string(),
  title: z.string(),
  description: z.string(),
  status: maintenanceStatusSchema,
  priority: maintenancePrioritySchema,
  reportedBy: idSchema,
  reportedByName: z.string(),
  assignedTo: z.string().nullable(),
  cost: z.string().nullable(),
  completedAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type CreateMaintenanceInput = z.infer<typeof createMaintenanceSchema>
export type UpdateMaintenanceInput = z.infer<typeof updateMaintenanceSchema>
export type MaintenanceWithRelationsDto = z.infer<
  typeof maintenanceWithRelationsSchema
>
