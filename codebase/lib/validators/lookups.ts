import { z } from "zod"

import { idSchema } from "@/lib/id"

export const departmentSchema = z.object({
  id: idSchema,
  name: z.string(),
  code: z.string(),
  createdAt: z.coerce.date(),
})

export type DepartmentDto = z.infer<typeof departmentSchema>

export const categorySchema = z.object({
  id: idSchema,
  name: z.string(),
  expectedLifeYears: z.number(),
  createdAt: z.coerce.date(),
})

export type CategoryDto = z.infer<typeof categorySchema>
