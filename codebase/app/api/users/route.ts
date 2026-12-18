import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { requirePermission } from "@/lib/auth/permissions"
import { createUserSchema } from "@/lib/validators/users"
import { listUsers, createUser } from "@/server/db/users"
import { AppError } from "@/lib/errors/app-error"

export async function GET() {
  try {
    await requireSession()
    const rows = await listUsers()
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    requirePermission(session, "manageUsers")

    const body = createUserSchema.parse(await request.json())
    const row = await createUser(body)
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
