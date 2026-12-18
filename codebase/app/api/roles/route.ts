import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { requirePermission } from "@/lib/auth/permissions"
import { createRoleSchema } from "@/lib/validators/roles"
import { createRole } from "@/server/db/roles"
import { listRolesCached } from "@/server/db/cached/roles"
import { invalidateRolesCache } from "@/server/cache/invalidate"

export async function GET() {
  try {
    await requireSession()
    const rows = await listRolesCached()
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    requirePermission(session, "manageRoles")

    const body = createRoleSchema.parse(await request.json())
    const row = await createRole(body)
    invalidateRolesCache()
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
