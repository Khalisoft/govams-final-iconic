import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { isReadOnly } from "@/lib/auth/permissions"
import {
  createMaintenanceSchema,
} from "@/lib/validators/maintenance"
import { invalidateMaintenanceCache } from "@/server/cache/invalidate"
import { createAuditLog } from "@/server/db/audit-logs"
import { listMaintenanceCached } from "@/server/db/cached/maintenance"
import {
  createMaintenanceRequest,
  updateMaintenanceRequest,
} from "@/server/db/maintenance"
import { AppError } from "@/lib/errors/app-error"

export async function GET() {
  try {
    await requireSession()
    const rows = await listMaintenanceCached()
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    if (isReadOnly(session)) {
      throw new AppError("FORBIDDEN", "Auditors cannot raise maintenance requests", 403)
    }

    const body = createMaintenanceSchema.parse(await request.json())
    const row = await createMaintenanceRequest(body, session.userId)

    await createAuditLog({
      entityType: "maintenance",
      entityId: row.id,
      action: "create",
      userId: session.userId,
      metadata: body,
    })

    invalidateMaintenanceCache()
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
