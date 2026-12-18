import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import {
  createPulseSessionSchema,
} from "@/lib/validators/pulse-sessions"
import {
  createPulseSession,
  listPulseSessionsByUser,
} from "@/server/db/pulse-sessions"

export async function GET() {
  try {
    const session = await requireSession()
    const rows = await listPulseSessionsByUser(session.userId)
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    const body = createPulseSessionSchema.parse(await request.json())
    const row = await createPulseSession(session.userId, body)
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
