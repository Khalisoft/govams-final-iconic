import { z } from "zod"

export const rolePermissionsSchema = z.object({
  manageUsers: z.boolean(),
  manageRoles: z.boolean(),
  manageDepartments: z.boolean(),
  registerAssets: z.boolean(),
  manageAssets: z.boolean(),
  logMaintenance: z.boolean(),
  approveTransfers: z.boolean(),
  approveDisposal: z.boolean(),
  readOnly: z.boolean(),
})

export type RolePermissions = z.infer<typeof rolePermissionsSchema>

export const PERMISSION_LABELS: Record<keyof RolePermissions, string> = {
  manageUsers: "Manage users",
  manageRoles: "Manage roles",
  manageDepartments: "Manage departments",
  registerAssets: "Register & edit assets",
  manageAssets: "Manage asset records",
  logMaintenance: "Log maintenance",
  approveTransfers: "Approve transfers",
  approveDisposal: "Approve disposal",
  readOnly: "Read-only access",
}

export const DEFAULT_SYSTEM_ROLES = [
  {
    id: "role_administrator",
    code: "administrator",
    name: "Administrator",
    isSystem: true,
    permissions: {
      manageUsers: true,
      manageRoles: true,
      manageDepartments: true,
      registerAssets: true,
      manageAssets: true,
      logMaintenance: true,
      approveTransfers: true,
      approveDisposal: true,
      readOnly: false,
    },
  },
  {
    id: "role_department_head",
    code: "department_head",
    name: "Department Head",
    isSystem: true,
    permissions: {
      manageUsers: false,
      manageRoles: false,
      manageDepartments: false,
      registerAssets: true,
      manageAssets: true,
      logMaintenance: true,
      approveTransfers: true,
      approveDisposal: true,
      readOnly: false,
    },
  },
  {
    id: "role_field_officer",
    code: "field_officer",
    name: "Field Officer",
    isSystem: true,
    permissions: {
      manageUsers: false,
      manageRoles: false,
      manageDepartments: false,
      registerAssets: true,
      manageAssets: false,
      logMaintenance: true,
      approveTransfers: false,
      approveDisposal: false,
      readOnly: false,
    },
  },
  {
    id: "role_auditor",
    code: "auditor",
    name: "Auditor",
    isSystem: true,
    permissions: {
      manageUsers: false,
      manageRoles: false,
      manageDepartments: false,
      registerAssets: false,
      manageAssets: false,
      logMaintenance: false,
      approveTransfers: false,
      approveDisposal: false,
      readOnly: true,
    },
  },
] as const

const fallbackByCode = new Map<string, RolePermissions>(
  DEFAULT_SYSTEM_ROLES.map((role) => [role.code, rolePermissionsSchema.parse(role.permissions)])
)

export function getDefaultPermissionsForRole(roleCode: string): RolePermissions {
  return (
    fallbackByCode.get(roleCode) ??
    rolePermissionsSchema.parse({
      manageUsers: false,
      manageRoles: false,
      manageDepartments: false,
      registerAssets: false,
      manageAssets: false,
      logMaintenance: false,
      approveTransfers: false,
      approveDisposal: false,
      readOnly: true,
    })
  )
}

export function getDefaultRoleName(roleCode: string): string {
  const role = DEFAULT_SYSTEM_ROLES.find((item) => item.code === roleCode)
  return role?.name ?? roleCode
}
