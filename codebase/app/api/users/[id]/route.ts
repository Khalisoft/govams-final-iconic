import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { requirePermission } from "@/lib/auth/permissions"
import { idSchema } from "@/lib/id"
import { updateUserSchema } from "@/lib/validators/users"
import { getUserById, updateUser } from "@/server/db/users"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { id } = await context.params
    idSchema.parse(id)
    const row = await getUserById(id)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireSession()
    requirePermission(session, "manageUsers")

    const { id } = await context.params
    idSchema.parse(id)
    const body = updateUserSchema.parse(await request.json())
    const row = await updateUser(id, body)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}
