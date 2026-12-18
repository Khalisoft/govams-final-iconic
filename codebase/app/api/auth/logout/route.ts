import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { clearSession } from "@/lib/auth/session"

export async function POST() {
  try {
    await clearSession()
    return jsonSuccess({ ok: true })
  } catch (error) {
    return handleApiError(error)
  }
}
