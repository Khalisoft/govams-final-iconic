import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { canLogMaintenance, canManageAssets, isReadOnly } from "@/lib/auth/permissions"
import { idSchema } from "@/lib/id"
import { updateMaintenanceSchema } from "@/lib/validators/maintenance"
import { invalidateMaintenanceCache } from "@/server/cache/invalidate"
import { createAuditLog } from "@/server/db/audit-logs"
import {
  getMaintenanceById,
  updateMaintenanceRequest,
} from "@/server/db/maintenance"
import { AppError } from "@/lib/errors/app-error"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { id } = await context.params
    idSchema.parse(id)
    const row = await getMaintenanceById(id)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    if (isReadOnly(session)) {
      throw new AppError("FORBIDDEN", "Auditors cannot update maintenance", 403)
    }
    if (!canManageAssets(session) && !canLogMaintenance(session)) {
      throw new AppError("FORBIDDEN", "You cannot update maintenance", 403)
    }

    const { id } = await context.params
    idSchema.parse(id)
    const body = updateMaintenanceSchema.parse(await request.json())
    const row = await updateMaintenanceRequest(id, body)

    await createAuditLog({
      entityType: "maintenance",
      entityId: id,
      action: "update",
      userId: session.userId,
      metadata: body,
    })

    invalidateMaintenanceCache()
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}
