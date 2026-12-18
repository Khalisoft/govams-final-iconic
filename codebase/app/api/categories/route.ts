import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { listCategoriesCached } from "@/server/db/cached/lookups"

export async function GET() {
  try {
    await requireSession()
    const rows = await listCategoriesCached()
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}
