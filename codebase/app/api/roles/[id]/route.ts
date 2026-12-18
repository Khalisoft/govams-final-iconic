import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { requirePermission } from "@/lib/auth/permissions"
import { idSchema } from "@/lib/id"
import { updateRoleSchema } from "@/lib/validators/roles"
import { deleteRole, updateRole } from "@/server/db/roles"
import { invalidateRolesCache } from "@/server/cache/invalidate"

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    requirePermission(session, "manageRoles")

    const { id } = await context.params
    idSchema.parse(id)
    const body = updateRoleSchema.parse(await request.json())
    const row = await updateRole(id, body)
    invalidateRolesCache()
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    requirePermission(session, "manageRoles")

    const { id } = await context.params
    idSchema.parse(id)
    await deleteRole(id)
    invalidateRolesCache()
    return jsonSuccess({ ok: true })
  } catch (error) {
    return handleApiError(error)
  }
}
