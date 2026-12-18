"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { PlusIcon, TrashIcon } from "@phosphor-icons/react"
import type { ColumnDef } from "@tanstack/react-table"

import { DataTable } from "@/components/data/data-table"
import { FormModal } from "@/components/modals/form-modal"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PERMISSION_LABELS, type RolePermissions } from "@/lib/auth/role-permissions"
import { canManageDepartments, canManageRoles, canManageUsers, getRoleLabel } from "@/lib/auth/permissions"
import type { RoleDto } from "@/lib/validators/roles"
import type { DepartmentDto } from "@/lib/validators/lookups"
import type { UserDto } from "@/lib/validators/users"
import { useDepartments } from "@/hooks/queries/use-lookups"
import { useSession } from "@/hooks/use-session"
import {
  useCreateDepartment,
  useCreateRole,
  useCreateUser,
  useDeleteDepartment,
  useDeleteRole,
  useRoles,
  useUpdateDepartment,
  useUpdateRole,
  useUpdateUser,
  useUsers,
} from "@/hooks/mutations/use-settings-mutations"

export function SettingsPageClient() {
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const canManageUsersTab = session ? canManageUsers(session) : false
  const canManageRolesTab = session ? canManageRoles(session) : false
  const canManageDepartmentsTab = session ? canManageDepartments(session) : false
  const initialTab = searchParams.get("tab") ?? "profile"
  const [tab, setTab] = useState(initialTab)

  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile, users, roles, and departments."
      />

      <Tabs value={tab} onValueChange={setTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="users" disabled={!canManageUsersTab}>
            Users
          </TabsTrigger>
          <TabsTrigger value="roles" disabled={!canManageRolesTab}>
            Roles
          </TabsTrigger>
          <TabsTrigger value="departments" disabled={!canManageDepartmentsTab}>
            Departments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card className="rounded-sm shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Your account</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {session ? (
                <>
                  <SettingsField label="Name" value={session.name} />
                  <SettingsField label="Email" value={session.email} />
                  <SettingsField
                    label="Role"
                    value={getRoleLabel(session.role, session.roleName)}
                  />
                  <SettingsField label="Organisation" value="KATDICT" />
                </>
              ) : (
                <Spinner className="size-5" />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          {canManageUsersTab ? <UsersTab /> : null}
        </TabsContent>

        <TabsContent value="roles">
          {canManageRolesTab ? <RolesTab /> : null}
        </TabsContent>

        <TabsContent value="departments">
          {canManageDepartmentsTab ? <DepartmentsTab /> : null}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SettingsField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1 border bg-muted/15 px-4 py-3">
      <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="text-sm">{value}</p>
    </div>
  )
}

function UsersTab() {
  const { data: users, isLoading } = useUsers()
  const { data: departments } = useDepartments()
  const { data: roles } = useRoles()
  const createUser = useCreateUser()
  const [createOpen, setCreateOpen] = useState(false)
  const [editUser, setEditUser] = useState<UserDto | null>(null)

  const columns = useMemo<ColumnDef<UserDto>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.email}</p>
          </div>
        ),
      },
      {
        id: "role",
        header: "Role",
        cell: ({ row }) => (
          <Badge variant="outline" className="text-[10px]">
            {getRoleLabel(row.original.role, row.original.roleName)}
          </Badge>
        ),
      },
      {
        accessorKey: "departmentName",
        header: "Department",
        cell: ({ row }) => row.original.departmentName ?? "—",
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant="secondary" className="text-[10px]">
            {row.original.isActive ? "Active" : "Inactive"}
          </Badge>
        ),
      },
    ],
    []
  )

  return (
    <Card className="rounded-sm shadow-none">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">User management</CardTitle>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <PlusIcon className="size-4" />
          Add user
        </Button>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={users ?? []}
          isLoading={isLoading}
          emptyTitle="No users"
          onRowClick={setEditUser}
        />
      </CardContent>

      <UserFormModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        departments={departments ?? []}
        roles={roles ?? []}
        onSubmit={async (values) => {
          await createUser.mutateAsync(values)
          setCreateOpen(false)
        }}
        isPending={createUser.isPending}
      />

      {editUser ? (
        <UserEditModal
          user={editUser}
          departments={departments ?? []}
        roles={roles ?? []}
          onClose={() => setEditUser(null)}
        />
      ) : null}
    </Card>
  )
}

function UserFormModal({
  open,
  onOpenChange,
  departments,
  roles,
  onSubmit,
  isPending,
  initial,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  departments: Array<{ id: string; name: string }>
  roles: Array<{ code: string; name: string }>
  onSubmit: (values: {
    name: string
    email: string
    password: string
    role: string
    departmentId?: string
    isActive?: boolean
  }) => Promise<void>
  isPending: boolean
  initial?: Partial<UserDto>
}) {
  const [name, setName] = useState(initial?.name ?? "")
  const [email, setEmail] = useState(initial?.email ?? "")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState(initial?.role ?? roles[0]?.code ?? "field_officer")
  const [departmentId, setDepartmentId] = useState(initial?.departmentId ?? undefined)
  const [isActive, setIsActive] = useState(initial?.isActive ?? true)

  useEffect(() => {
    if (open) {
      setName(initial?.name ?? "")
      setEmail(initial?.email ?? "")
      setPassword("")
      setRole(initial?.role ?? roles[0]?.code ?? "field_officer")
      setDepartmentId(initial?.departmentId ?? undefined)
      setIsActive(initial?.isActive ?? true)
    }
  }, [open, initial, roles])

  const requiresPassword = !initial

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit user" : "Create user"}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (requiresPassword && password.length < 8) return
              void onSubmit({
                name,
                email,
                password,
                role,
                departmentId,
                isActive,
              })
            }}
            disabled={isPending || !name || !email || (requiresPassword && password.length < 8)}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="space-y-2">
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>{initial ? "New password (optional)" : "Password"}</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Role</Label>
          <SearchableSelect
            options={roles.map((item) => ({ label: item.name, value: item.code }))}
            value={role}
            onValueChange={(v) => v && setRole(v)}
            allowClear={false}
          />
        </div>
        <div className="space-y-2">
          <Label>Department</Label>
          <SearchableSelect
            options={departments.map((d) => ({ label: d.name, value: d.id }))}
            value={departmentId}
            onValueChange={setDepartmentId}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={isActive}
            onCheckedChange={(checked) => setIsActive(checked === true)}
          />
          Active account
        </label>
      </div>
    </FormModal>
  )
}

function UserEditModal({
  user,
  departments,
  roles,
  onClose,
}: {
  user: UserDto
  departments: Array<{ id: string; name: string }>
  roles: Array<{ code: string; name: string }>
  onClose: () => void
}) {
  const updateUser = useUpdateUser(user.id)

  return (
    <UserFormModal
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      departments={departments}
      roles={roles}
      initial={user}
      isPending={updateUser.isPending}
      onSubmit={async (values) => {
        await updateUser.mutateAsync({
          name: values.name,
          email: values.email,
          role: values.role,
          departmentId: values.departmentId ?? null,
          isActive: values.isActive,
          ...(values.password.length >= 8 ? { password: values.password } : {}),
        })
        onClose()
      }}
    />
  )
}

function RolesTab() {
  const { data: roles, isLoading } = useRoles()
  const createRole = useCreateRole()
  const deleteRole = useDeleteRole()
  const [createOpen, setCreateOpen] = useState(false)
  const [editRole, setEditRole] = useState<RoleDto | null>(null)

  const columns = useMemo<ColumnDef<RoleDto>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Role",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {row.original.code}
            </p>
          </div>
        ),
      },
      {
        id: "permissions",
        header: "Permissions",
        cell: ({ row }) => (
          <p className="text-xs text-muted-foreground">
            {summarizePermissions(row.original.permissions)}
          </p>
        ),
      },
      {
        id: "type",
        header: "Type",
        cell: ({ row }) =>
          row.original.isSystem ? (
            <Badge variant="secondary" className="text-[10px]">
              System
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">Custom</span>
          ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) =>
          row.original.isSystem ? null : (
            <Button
              size="sm"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation()
                void deleteRole.mutateAsync(row.original.id)
              }}
            >
              <TrashIcon className="size-4" />
            </Button>
          ),
      },
    ],
    [deleteRole]
  )

  return (
    <Card className="rounded-sm shadow-none">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Roles & permissions</CardTitle>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <PlusIcon className="size-4" />
          Add role
        </Button>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={roles ?? []}
          isLoading={isLoading}
          emptyTitle="No roles"
          onRowClick={setEditRole}
        />
      </CardContent>

      <RoleFormModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={async (values) => {
          await createRole.mutateAsync(values)
          setCreateOpen(false)
        }}
        isPending={createRole.isPending}
      />

      {editRole ? (
        <RoleEditModal role={editRole} onClose={() => setEditRole(null)} />
      ) : null}
    </Card>
  )
}

function summarizePermissions(permissions: RolePermissions) {
  const enabled = (Object.keys(PERMISSION_LABELS) as Array<keyof RolePermissions>).filter(
    (key) => permissions[key]
  )
  if (enabled.length === 0) return "No permissions enabled"
  return enabled
    .slice(0, 4)
    .map((key) => PERMISSION_LABELS[key])
    .join(" · ")
    .concat(enabled.length > 4 ? ` · +${enabled.length - 4} more` : "")
}

function RoleFormModal({
  open,
  onOpenChange,
  onSubmit,
  isPending,
  initial,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: {
    code: string
    name: string
    permissions: RolePermissions
  }) => Promise<void>
  isPending: boolean
  initial?: RoleDto
}) {
  const [code, setCode] = useState(initial?.code ?? "")
  const [name, setName] = useState(initial?.name ?? "")
  const [permissions, setPermissions] = useState<RolePermissions>(
    initial?.permissions ?? emptyPermissions()
  )

  useEffect(() => {
    if (open) {
      setCode(initial?.code ?? "")
      setName(initial?.name ?? "")
      setPermissions(initial?.permissions ?? emptyPermissions())
    }
  }, [open, initial])

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title={initial ? "Edit role" : "Create role"}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => void onSubmit({ code, name, permissions })}
            disabled={
              isPending ||
              !name ||
              (!initial && !code) ||
              (initial ? false : !/^[a-z][a-z0-9_]*$/.test(code))
            }
          >
            Save
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        {!initial ? (
          <div className="space-y-2">
            <Label>Code</Label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toLowerCase())}
              placeholder="custom_role"
            />
          </div>
        ) : (
          <SettingsField label="Code" value={initial.code} />
        )}
        <div className="space-y-2">
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <PermissionFields permissions={permissions} onChange={setPermissions} />
      </div>
    </FormModal>
  )
}

function RoleEditModal({ role, onClose }: { role: RoleDto; onClose: () => void }) {
  const updateRole = useUpdateRole(role.id)

  return (
    <RoleFormModal
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      initial={role}
      isPending={updateRole.isPending}
      onSubmit={async (values) => {
        await updateRole.mutateAsync({
          name: values.name,
          permissions: values.permissions,
        })
        onClose()
      }}
    />
  )
}

function PermissionFields({
  permissions,
  onChange,
}: {
  permissions: RolePermissions
  onChange: (permissions: RolePermissions) => void
}) {
  return (
    <div className="space-y-3">
      <Label>Permissions</Label>
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(PERMISSION_LABELS) as Array<keyof RolePermissions>).map((key) => (
          <label key={key} className="flex items-start gap-2 border bg-muted/10 px-3 py-2 text-sm">
            <Checkbox
              checked={permissions[key]}
              onCheckedChange={(checked) =>
                onChange({ ...permissions, [key]: checked === true })
              }
            />
            <span>{PERMISSION_LABELS[key]}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

function emptyPermissions(): RolePermissions {
  return {
    manageUsers: false,
    manageRoles: false,
    manageDepartments: false,
    registerAssets: false,
    manageAssets: false,
    logMaintenance: false,
    approveTransfers: false,
    approveDisposal: false,
    readOnly: false,
  }
}

function DepartmentsTab() {
  const { data: departments, isLoading } = useDepartments()
  const createDepartment = useCreateDepartment()
  const deleteDepartment = useDeleteDepartment()
  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState("")
  const [code, setCode] = useState("")
  const [editDepartment, setEditDepartment] = useState<DepartmentDto | null>(null)
  const [editName, setEditName] = useState("")
  const [editCode, setEditCode] = useState("")
  const updateDepartment = useUpdateDepartment(editDepartment?.id ?? "")

  const columns = useMemo<ColumnDef<DepartmentDto>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => <p className="font-medium">{row.original.name}</p>,
      },
      {
        accessorKey: "code",
        header: "Code",
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.code}</span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button
              size="sm"
              variant="outline"
              onClick={(event) => {
                event.stopPropagation()
                setEditDepartment(row.original)
                setEditName(row.original.name)
                setEditCode(row.original.code)
              }}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation()
                void deleteDepartment.mutateAsync(row.original.id)
              }}
            >
              <TrashIcon className="size-4" />
            </Button>
          </div>
        ),
      },
    ],
    [deleteDepartment]
  )

  return (
    <Card className="rounded-sm shadow-none">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Departments</CardTitle>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <PlusIcon className="size-4" />
          Add department
        </Button>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={departments ?? []}
          isLoading={isLoading}
          emptyTitle="No departments"
        />
      </CardContent>

      <FormModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Add department"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                await createDepartment.mutateAsync({ name, code })
                setCreateOpen(false)
                setName("")
                setCode("")
              }}
              disabled={createDepartment.isPending || !name || !code}
            >
              Create
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Code</Label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={10}
            />
          </div>
        </div>
      </FormModal>

      {editDepartment ? (
        <FormModal
          open
          onOpenChange={(open) => {
            if (!open) setEditDepartment(null)
          }}
          title="Edit department"
          footer={
            <>
              <Button variant="outline" onClick={() => setEditDepartment(null)}>
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  await updateDepartment.mutateAsync({
                    name: editName,
                    code: editCode,
                  })
                  setEditDepartment(null)
                }}
                disabled={updateDepartment.isPending || !editName || !editCode}
              >
                Save
              </Button>
            </>
          }
        >
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Code</Label>
              <Input
                value={editCode}
                onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                maxLength={10}
              />
            </div>
          </div>
        </FormModal>
      ) : null}
    </Card>
  )
}
