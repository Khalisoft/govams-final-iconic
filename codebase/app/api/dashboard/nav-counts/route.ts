import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { getNavCountsCached } from "@/server/db/cached/assets"

export async function GET() {
  try {
    await requireSession()
    const counts = await getNavCountsCached()
    return jsonSuccess(counts)
  } catch (error) {
    return handleApiError(error)
  }
}
