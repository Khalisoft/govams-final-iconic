import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { canApproveDisposal } from "@/lib/auth/permissions"
import { idSchema } from "@/lib/id"
import { updateDisposalSchema } from "@/lib/validators/disposal"
import { invalidateDisposalCache } from "@/server/cache/invalidate"
import { createAuditLog } from "@/server/db/audit-logs"
import { getDisposalById, updateDisposalRequest } from "@/server/db/disposal"
import { AppError } from "@/lib/errors/app-error"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { id } = await context.params
    idSchema.parse(id)
    const row = await getDisposalById(id)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    if (!canApproveDisposal(session)) {
      throw new AppError("FORBIDDEN", "You cannot approve disposal requests", 403)
    }

    const { id } = await context.params
    idSchema.parse(id)
    const body = updateDisposalSchema.parse(await request.json())
    const row = await updateDisposalRequest(id, body.action, session.name)

    await createAuditLog({
      entityType: "disposal",
      entityId: id,
      action: body.action,
      userId: session.userId,
    })

    invalidateDisposalCache()
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}
