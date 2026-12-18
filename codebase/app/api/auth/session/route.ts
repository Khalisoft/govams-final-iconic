import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { getSession } from "@/lib/auth/session"

export async function GET() {
  try {
    const session = await getSession()
    return jsonSuccess({ session })
  } catch (error) {
    return handleApiError(error)
  }
}
