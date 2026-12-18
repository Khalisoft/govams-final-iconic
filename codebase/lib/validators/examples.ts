import { z } from "zod"

import { idSchema } from "@/lib/id"

export const exampleSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export const createExampleSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
})

export const updateExampleSchema = createExampleSchema.partial()

export type ExampleDto = z.infer<typeof exampleSchema>
export type CreateExampleInput = z.infer<typeof createExampleSchema>
export type UpdateExampleInput = z.infer<typeof updateExampleSchema>
