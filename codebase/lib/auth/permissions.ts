import type { RolePermissions } from "@/lib/auth/role-permissions"
import { getDefaultRoleName } from "@/lib/auth/role-permissions"
import type { SessionUser } from "@/lib/auth/types"
import { AppError } from "@/lib/errors/app-error"

type PermissionSource = Pick<SessionUser, "permissions"> | RolePermissions

function getPermissions(source: PermissionSource): RolePermissions {
  return "permissions" in source ? source.permissions : source
}

export function hasRole(session: SessionUser, ...roles: string[]) {
  return roles.includes(session.role)
}

export function requireRole(session: SessionUser, ...roles: string[]) {
  if (!hasRole(session, ...roles)) {
    throw new AppError("FORBIDDEN", "You do not have permission for this action", 403)
  }
}

export function requirePermission(
  session: SessionUser,
  permission: keyof RolePermissions
) {
  if (!session.permissions[permission]) {
    throw new AppError("FORBIDDEN", "You do not have permission for this action", 403)
  }
}

export function canManageUsers(source: PermissionSource) {
  return getPermissions(source).manageUsers
}

export function canManageRoles(source: PermissionSource) {
  return getPermissions(source).manageRoles
}

export function canManageDepartments(source: PermissionSource) {
  return getPermissions(source).manageDepartments
}

export function canManageAssets(source: PermissionSource) {
  return getPermissions(source).manageAssets
}

export function canRegisterAssets(source: PermissionSource) {
  return getPermissions(source).registerAssets
}

export function canLogMaintenance(source: PermissionSource) {
  return getPermissions(source).logMaintenance
}

export function canApproveTransfers(source: PermissionSource) {
  return getPermissions(source).approveTransfers
}

export function canApproveDisposal(source: PermissionSource) {
  return getPermissions(source).approveDisposal
}

export function isReadOnly(source: PermissionSource) {
  return getPermissions(source).readOnly
}

export function getRoleLabel(roleCode: string, roleName?: string) {
  return roleName ?? getDefaultRoleName(roleCode)
}

/** @deprecated Use dynamic roles from the API instead. */
export const ROLE_LABELS: Record<string, string> = {
  field_officer: "Field Officer",
  department_head: "Department Head",
  administrator: "Administrator",
  auditor: "Auditor",
}
