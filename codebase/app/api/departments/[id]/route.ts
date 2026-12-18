import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { requirePermission } from "@/lib/auth/permissions"
import { idSchema } from "@/lib/id"
import { updateDepartmentSchema } from "@/lib/validators/users"
import {
  deleteDepartment,
  updateDepartment,
} from "@/server/db/departments"
import { invalidateAssetsCache } from "@/server/cache/invalidate"

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    requirePermission(session, "manageDepartments")

    const { id } = await context.params
    idSchema.parse(id)
    const body = updateDepartmentSchema.parse(await request.json())
    const row = await updateDepartment(id, body)
    invalidateAssetsCache()
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    requirePermission(session, "manageDepartments")

    const { id } = await context.params
    idSchema.parse(id)
    await deleteDepartment(id)
    invalidateAssetsCache()
    return jsonSuccess({ ok: true })
  } catch (error) {
    return handleApiError(error)
  }
}
