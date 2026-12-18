import { z } from "zod"

import { idSchema } from "@/lib/id"
import { assetImagesSchema } from "@/lib/assets/images"

export const assetStatusSchema = z.enum([
  "active",
  "maintenance",
  "disposed",
  "pending_disposal",
])

export const assetSchema = z.object({
  id: idSchema,
  assetTag: z.string(),
  name: z.string(),
  serialNumber: z.string(),
  categoryId: idSchema,
  departmentId: idSchema,
  custodianId: idSchema,
  custodianName: z.string(),
  status: assetStatusSchema,
  procurementDate: z.coerce.date().nullable(),
  monetaryValue: z.string(),
  location: z.string().nullable(),
  notes: z.string().nullable(),
  imageUrl: z.string().nullable(),
  imageUrls: z.array(z.string().url()).nullable().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export const assetWithRelationsSchema = assetSchema.extend({
  categoryName: z.string().optional(),
  departmentName: z.string().optional(),
  expectedLifeYears: z.number().optional(),
})

export const createAssetSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  categoryId: idSchema,
  departmentId: idSchema,
  custodianId: idSchema,
  procurementDate: z.coerce.date().optional(),
  monetaryValue: z.coerce.number().min(0, "Value must be positive"),
  location: z.string().max(200).optional(),
  notes: z.string().max(1000).optional(),
  imageUrl: z.string().url().optional().nullable(),
  imageUrls: assetImagesSchema,
})

export const updateAssetSchema = createAssetSchema.partial().extend({
  status: assetStatusSchema.optional(),
})

export const listAssetsQuerySchema = z.object({
  q: z.string().optional(),
  departmentId: idSchema.optional(),
  categoryId: idSchema.optional(),
  status: assetStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z
    .enum([
      "createdAt:desc",
      "createdAt:asc",
      "name:asc",
      "name:desc",
      "monetaryValue:desc",
    ])
    .default("createdAt:desc"),
})

export const checkDuplicateQuerySchema = z.object({
  name: z.string().optional(),
  serialNumber: z.string().optional(),
})

export type AssetDto = z.infer<typeof assetSchema>
export type AssetWithRelationsDto = z.infer<typeof assetWithRelationsSchema>
export type CreateAssetInput = z.infer<typeof createAssetSchema>
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>
export type ListAssetsQuery = z.infer<typeof listAssetsQuerySchema>
