import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { canApproveTransfers } from "@/lib/auth/permissions"
import { idSchema } from "@/lib/id"
import { updateTransferStatusSchema } from "@/lib/validators/transfers"
import { invalidateTransfersCache } from "@/server/cache/invalidate"
import { createAuditLog } from "@/server/db/audit-logs"
import { getTransferById, updateTransferStatus } from "@/server/db/transfers"
import { AppError } from "@/lib/errors/app-error"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { id } = await context.params
    idSchema.parse(id)
    const row = await getTransferById(id)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    if (!canApproveTransfers(session)) {
      throw new AppError("FORBIDDEN", "You cannot approve transfers", 403)
    }

    const { id } = await context.params
    idSchema.parse(id)
    const body = updateTransferStatusSchema.parse(await request.json())
    const receivedByUserId =
      body.status === "completed" ? session.userId : undefined
    const row = await updateTransferStatus(id, body.status, receivedByUserId)

    await createAuditLog({
      entityType: "transfer",
      entityId: id,
      action: `status:${body.status}`,
      userId: session.userId,
    })

    invalidateTransfersCache(row.assetId)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}
