import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { getDashboardStatsCached } from "@/server/db/cached/assets"

export async function GET() {
  try {
    await requireSession()
    const stats = await getDashboardStatsCached()
    return jsonSuccess(stats)
  } catch (error) {
    return handleApiError(error)
  }
}
