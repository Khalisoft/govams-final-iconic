import { asc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { departments, govamsRoles, users } from "@/lib/db/schema"
import { hashPassword } from "@/lib/auth/password"
import { AppError } from "@/lib/errors/app-error"
import type { CreateUserInput, UpdateUserInput } from "@/lib/validators/users"
import { getRoleByCode } from "@/server/db/roles"

async function assertRoleExists(roleCode: string) {
  const role = await getRoleByCode(roleCode)
  if (!role) {
    throw new AppError("VALIDATION", "Selected role does not exist", 400)
  }
  return role
}

export async function listUsers() {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      roleName: govamsRoles.name,
      departmentId: users.departmentId,
      departmentName: departments.name,
      isActive: users.isActive,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .leftJoin(departments, eq(users.departmentId, departments.id))
    .leftJoin(govamsRoles, eq(users.role, govamsRoles.code))
    .orderBy(asc(users.name))
}

export async function getUserByEmail(email: string) {
  const [row] = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1)
  return row ?? null
}

export async function getUserById(id: string) {
  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      roleName: govamsRoles.name,
      departmentId: users.departmentId,
      departmentName: departments.name,
      isActive: users.isActive,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .leftJoin(departments, eq(users.departmentId, departments.id))
    .leftJoin(govamsRoles, eq(users.role, govamsRoles.code))
    .where(eq(users.id, id))
    .limit(1)

  if (!row) {
    throw new AppError("NOT_FOUND", "User not found", 404)
  }

  return row
}

export async function createUser(data: CreateUserInput) {
  await assertRoleExists(data.role)
  const passwordHash = await hashPassword(data.password)

  const [row] = await db
    .insert(users)
    .values({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      role: data.role,
      departmentId: data.departmentId,
      isActive: data.isActive ?? true,
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      departmentId: users.departmentId,
      isActive: users.isActive,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })

  return row
}

export async function updateUser(id: string, data: UpdateUserInput) {
  const updates: Partial<typeof users.$inferInsert> = {
    updatedAt: new Date(),
  }

  if (data.name !== undefined) updates.name = data.name
  if (data.email !== undefined) updates.email = data.email.toLowerCase()
  if (data.role !== undefined) {
    await assertRoleExists(data.role)
    updates.role = data.role
  }
  if (data.departmentId !== undefined) updates.departmentId = data.departmentId
  if (data.isActive !== undefined) updates.isActive = data.isActive
  if (data.password) {
    updates.passwordHash = await hashPassword(data.password)
  }

  const [row] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, id))
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      departmentId: users.departmentId,
      isActive: users.isActive,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })

  if (!row) {
    throw new AppError("NOT_FOUND", "User not found", 404)
  }

  return row
}

export async function authenticateUser(email: string, password: string) {
  const { verifyPassword } = await import("@/lib/auth/password")
  const user = await getUserByEmail(email)

  if (!user || !user.isActive) {
    return null
  }

  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) {
    return null
  }

  const role = await getRoleByCode(user.role)

  return {
    ...user,
    roleName: role?.name ?? user.role,
    permissions: role?.permissions ?? undefined,
  }
}

