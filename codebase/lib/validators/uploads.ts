import { z } from "zod"

export const cdnFileSchema = z.object({
  id: z.string(),
  name: z.string(),
  publicUrl: z.string().url(),
})

export const cdnUploadResponseSchema = z.object({
  uploaded: z.array(cdnFileSchema).min(1),
})

export const cdnListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  q: z.string().optional(),
})

export type CdnFileDto = z.infer<typeof cdnFileSchema>
