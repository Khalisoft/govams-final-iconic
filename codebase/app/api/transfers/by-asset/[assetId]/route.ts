import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { idSchema } from "@/lib/id"
import { listTransfersByAsset } from "@/server/db/transfers"

type RouteContext = { params: Promise<{ assetId: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { assetId } = await context.params
    idSchema.parse(assetId)
    const rows = await listTransfersByAsset(assetId)
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}
