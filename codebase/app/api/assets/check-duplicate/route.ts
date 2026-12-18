import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { checkDuplicateQuerySchema } from "@/lib/validators/assets"
import { findSimilarAssetsCached } from "@/server/db/cached/assets"

export async function GET(request: Request) {
  try {
    await requireSession()
    const { searchParams } = new URL(request.url)
    const query = checkDuplicateQuerySchema.parse(
      Object.fromEntries(searchParams.entries())
    )
    const matches = await findSimilarAssetsCached(query.name, query.serialNumber)
    return jsonSuccess(matches)
  } catch (error) {
    return handleApiError(error)
  }
}
