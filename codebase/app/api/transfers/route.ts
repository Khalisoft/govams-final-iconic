import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { isReadOnly } from "@/lib/auth/permissions"
import { createTransferSchema } from "@/lib/validators/transfers"
import { invalidateTransfersCache } from "@/server/cache/invalidate"
import { createAuditLog } from "@/server/db/audit-logs"
import { listTransfersCached } from "@/server/db/cached/transfers"
import { createTransfer } from "@/server/db/transfers"
import { AppError } from "@/lib/errors/app-error"

export async function GET() {
  try {
    await requireSession()
    const rows = await listTransfersCached()
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    if (isReadOnly(session)) {
      throw new AppError("FORBIDDEN", "Auditors cannot create transfers", 403)
    }

    const body = createTransferSchema.parse(await request.json())
    const row = await createTransfer(body, session.userId)

    await createAuditLog({
      entityType: "transfer",
      entityId: row.id,
      action: "create",
      userId: session.userId,
      metadata: body,
    })

    invalidateTransfersCache(row.assetId)
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
