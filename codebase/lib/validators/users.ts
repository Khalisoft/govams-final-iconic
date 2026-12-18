import { z } from "zod"

import { idSchema } from "@/lib/id"

export const userRoleSchema = z.string().min(2).max(50)

export const userSchema = z.object({
  id: idSchema,
  name: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
  roleName: z.string().optional(),
  departmentId: idSchema.nullable(),
  departmentName: z.string().nullable().optional(),
  isActive: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export const createUserSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: userRoleSchema,
  departmentId: idSchema.optional(),
  isActive: z.boolean().optional(),
})

export const updateUserSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  email: z.email().optional(),
  password: z.string().min(8).optional(),
  role: userRoleSchema.optional(),
  departmentId: idSchema.nullable().optional(),
  isActive: z.boolean().optional(),
})

export type UserDto = z.infer<typeof userSchema>
export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>

export const createDepartmentSchema = z.object({
  name: z.string().min(1).max(200),
  code: z.string().min(2).max(10).toUpperCase(),
})

export const updateDepartmentSchema = createDepartmentSchema.partial()

export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>
