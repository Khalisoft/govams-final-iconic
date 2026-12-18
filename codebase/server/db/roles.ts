import { asc, eq, sql } from "drizzle-orm"

import { db } from "@/lib/db"
import { govamsRoles, users } from "@/lib/db/schema"
import { rolePermissionsSchema } from "@/lib/auth/role-permissions"
import { AppError } from "@/lib/errors/app-error"
import type { CreateRoleInput, UpdateRoleInput } from "@/lib/validators/roles"

function parsePermissions(value: unknown) {
  return rolePermissionsSchema.parse(value)
}

export async function listRoles() {
  const rows = await db
    .select()
    .from(govamsRoles)
    .orderBy(asc(govamsRoles.name))

  return rows.map((row) => ({
    ...row,
    permissions: parsePermissions(row.permissions),
  }))
}

export async function getRoleByCode(code: string) {
  const [row] = await db
    .select()
    .from(govamsRoles)
    .where(eq(govamsRoles.code, code))
    .limit(1)

  if (!row) return null

  return {
    ...row,
    permissions: parsePermissions(row.permissions),
  }
}

export async function getRoleById(id: string) {
  const [row] = await db
    .select()
    .from(govamsRoles)
    .where(eq(govamsRoles.id, id))
    .limit(1)

  if (!row) {
    throw new AppError("NOT_FOUND", "Role not found", 404)
  }

  return {
    ...row,
    permissions: parsePermissions(row.permissions),
  }
}

export async function createRole(data: CreateRoleInput) {
  const [row] = await db
    .insert(govamsRoles)
    .values({
      code: data.code,
      name: data.name,
      permissions: data.permissions,
      isSystem: false,
    })
    .returning()

  return {
    ...row,
    permissions: parsePermissions(row.permissions),
  }
}

export async function updateRole(id: string, data: UpdateRoleInput) {
  const existing = await getRoleById(id)

  const [row] = await db
    .update(govamsRoles)
    .set({
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.permissions !== undefined ? { permissions: data.permissions } : {}),
      updatedAt: new Date(),
    })
    .where(eq(govamsRoles.id, id))
    .returning()

  if (!row) {
    throw new AppError("NOT_FOUND", "Role not found", 404)
  }

  return {
    ...row,
    permissions: parsePermissions(row.permissions),
    previousCode: existing.code,
  }
}

export async function deleteRole(id: string) {
  const role = await getRoleById(id)

  if (role.isSystem) {
    throw new AppError("FORBIDDEN", "System roles cannot be deleted", 403)
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(eq(users.role, role.code))

  if (count > 0) {
    throw new AppError(
      "CONFLICT",
      "Remove or reassign users before deleting this role",
      409
    )
  }

  await db.delete(govamsRoles).where(eq(govamsRoles.id, id))
}
