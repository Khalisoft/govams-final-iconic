import { z } from "zod"

import { idSchema } from "@/lib/id"

export const transferStatusSchema = z.enum([
  "pending",
  "approved",
  "rejected",
  "completed",
])

export const createTransferSchema = z.object({
  assetId: idSchema,
  toDepartmentId: idSchema,
  toCustodianId: idSchema,
  reason: z.string().min(1).max(500),
})

export const updateTransferStatusSchema = z.object({
  status: z.enum(["approved", "rejected", "completed"]),
})

export type UpdateTransferStatusInput = z.infer<
  typeof updateTransferStatusSchema
>

export const transferWithRelationsSchema = z.object({
  id: idSchema,
  assetId: idSchema,
  assetName: z.string(),
  assetTag: z.string(),
  fromDepartmentId: idSchema,
  fromDepartmentName: z.string(),
  toDepartmentId: idSchema,
  toDepartmentName: z.string(),
  fromCustodian: z.string(),
  toCustodian: z.string(),
  initiatedBy: idSchema,
  initiatedByName: z.string(),
  receivedBy: z.string().nullable(),
  reason: z.string(),
  status: transferStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export const transferByAssetSchema = z.object({
  id: idSchema,
  fromDepartmentName: z.string(),
  toDepartmentName: z.string(),
  fromCustodian: z.string(),
  toCustodian: z.string(),
  initiatedBy: idSchema,
  initiatedByName: z.string(),
  receivedBy: z.string().nullable(),
  status: transferStatusSchema,
  reason: z.string(),
  createdAt: z.coerce.date(),
})

export type CreateTransferInput = z.infer<typeof createTransferSchema>
export type TransferWithRelationsDto = z.infer<
  typeof transferWithRelationsSchema
>
export type TransferByAssetDto = z.infer<typeof transferByAssetSchema>
