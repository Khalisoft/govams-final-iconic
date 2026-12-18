import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { isReadOnly } from "@/lib/auth/permissions"
import {
  createDisposalSchema,
  updateDisposalSchema,
} from "@/lib/validators/disposal"
import { invalidateDisposalCache } from "@/server/cache/invalidate"
import { createAuditLog } from "@/server/db/audit-logs"
import { listDisposalCached } from "@/server/db/cached/disposal"
import { createDisposalRequest, updateDisposalRequest } from "@/server/db/disposal"
import { AppError } from "@/lib/errors/app-error"

export async function GET() {
  try {
    await requireSession()
    const rows = await listDisposalCached()
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    if (isReadOnly(session)) {
      throw new AppError("FORBIDDEN", "Auditors cannot request disposal", 403)
    }

    const body = createDisposalSchema.parse(await request.json())
    const row = await createDisposalRequest(body, session.userId)

    await createAuditLog({
      entityType: "disposal",
      entityId: row.id,
      action: "create",
      userId: session.userId,
      metadata: body,
    })

    invalidateDisposalCache()
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
