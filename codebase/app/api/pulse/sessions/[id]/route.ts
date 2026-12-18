import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { idSchema } from "@/lib/id"
import { updatePulseSessionSchema } from "@/lib/validators/pulse-sessions"
import { updatePulseSession } from "@/server/db/pulse-sessions"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const auth = await requireSession()
    const { id } = await context.params
    idSchema.parse(id)
    const body = updatePulseSessionSchema.parse(await request.json())
    const row = await updatePulseSession(id, auth.userId, body)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}
