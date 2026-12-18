import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { buildPaginatedMeta } from "@/lib/api/response"
import { requireSession } from "@/lib/auth/session"
import { canRegisterAssets } from "@/lib/auth/permissions"
import { createAssetSchema, listAssetsQuerySchema } from "@/lib/validators/assets"
import { invalidateAssetsCache } from "@/server/cache/invalidate"
import { createAuditLog } from "@/server/db/audit-logs"
import { listAssetsCached } from "@/server/db/cached/assets"
import { createAsset } from "@/server/db/assets"
import { AppError } from "@/lib/errors/app-error"

export async function GET(request: Request) {
  try {
    await requireSession()
    const { searchParams } = new URL(request.url)
    const query = listAssetsQuerySchema.parse(
      Object.fromEntries(searchParams.entries())
    )
    const { rows, total } = await listAssetsCached(query)
    return jsonSuccess(rows, buildPaginatedMeta(query.page, query.limit, total))
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    if (!canRegisterAssets(session)) {
      throw new AppError("FORBIDDEN", "You cannot register assets", 403)
    }

    const body = createAssetSchema.parse(await request.json())
    const row = await createAsset(body)

    await createAuditLog({
      entityType: "asset",
      entityId: row.id,
      action: "create",
      userId: session.userId,
      metadata: { name: row.name, assetTag: row.assetTag },
    })

    invalidateAssetsCache(row.id)
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
