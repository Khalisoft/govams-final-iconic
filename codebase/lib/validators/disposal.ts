import { z } from "zod"

import { idSchema } from "@/lib/id"

export const disposalStatusSchema = z.enum([
  "pending_dept_head",
  "pending_admin",
  "approved",
  "rejected",
])

export const createDisposalSchema = z.object({
  assetId: idSchema,
  reason: z.string().min(1).max(500),
})

export const updateDisposalSchema = z.object({
  action: z.enum(["approve_dept_head", "approve_admin", "reject"]),
})

export const disposalWithRelationsSchema = z.object({
  id: idSchema,
  assetId: idSchema,
  assetName: z.string(),
  assetTag: z.string(),
  reason: z.string(),
  status: disposalStatusSchema,
  requestedBy: idSchema,
  requestedByName: z.string(),
  deptHeadApprovedBy: z.string().nullable(),
  adminApprovedBy: z.string().nullable(),
  disposalDate: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type CreateDisposalInput = z.infer<typeof createDisposalSchema>
export type DisposalWithRelationsDto = z.infer<
  typeof disposalWithRelationsSchema
>
