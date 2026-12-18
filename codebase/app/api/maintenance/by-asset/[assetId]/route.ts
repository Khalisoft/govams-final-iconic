import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { idSchema } from "@/lib/id"
import { listMaintenanceByAsset } from "@/server/db/maintenance"

type RouteContext = { params: Promise<{ assetId: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { assetId } = await context.params
    idSchema.parse(assetId)
    const rows = await listMaintenanceByAsset(assetId)
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}
