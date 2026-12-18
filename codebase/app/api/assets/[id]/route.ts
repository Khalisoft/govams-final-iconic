import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { canManageAssets } from "@/lib/auth/permissions"
import { idSchema } from "@/lib/id"
import { updateAssetSchema } from "@/lib/validators/assets"
import { invalidateAssetsCache } from "@/server/cache/invalidate"
import { createAuditLog } from "@/server/db/audit-logs"
import { getAssetByIdCached } from "@/server/db/cached/assets"
import { updateAsset } from "@/server/db/assets"
import { AppError } from "@/lib/errors/app-error"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { id } = await context.params
    idSchema.parse(id)
    const row = await getAssetByIdCached(id)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    if (!canManageAssets(session)) {
      throw new AppError("FORBIDDEN", "You cannot update assets", 403)
    }

    const { id } = await context.params
    idSchema.parse(id)
    const body = updateAssetSchema.parse(await request.json())
    const row = await updateAsset(id, body)

    await createAuditLog({
      entityType: "asset",
      entityId: id,
      action: "update",
      userId: session.userId,
      metadata: body,
    })

    invalidateAssetsCache(id)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}
