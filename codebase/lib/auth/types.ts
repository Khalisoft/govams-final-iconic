import type { RolePermissions } from "@/lib/auth/role-permissions"

/** Role code stored on users and in the session JWT. */
export type UserRole = string

export type SessionUser = {
  userId: string
  name: string
  email: string
  role: UserRole
  roleName: string
  permissions: RolePermissions
}

export type SessionPayload = SessionUser & {
  exp: number
}
