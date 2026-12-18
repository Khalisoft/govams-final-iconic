import { z } from "zod"

import { idSchema } from "@/lib/id"
import { rolePermissionsSchema } from "@/lib/auth/role-permissions"

export const roleCodeSchema = z
  .string()
  .min(2)
  .max(50)
  .regex(/^[a-z][a-z0-9_]*$/, "Use lowercase letters, numbers, and underscores")

export const roleSchema = z.object({
  id: idSchema,
  code: roleCodeSchema,
  name: z.string().min(1).max(200),
  permissions: rolePermissionsSchema,
  isSystem: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export const createRoleSchema = z.object({
  code: roleCodeSchema,
  name: z.string().min(1).max(200),
  permissions: rolePermissionsSchema,
})

export const updateRoleSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  permissions: rolePermissionsSchema.optional(),
})

export type RoleDto = z.infer<typeof roleSchema>
export type CreateRoleInput = z.infer<typeof createRoleSchema>
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>
