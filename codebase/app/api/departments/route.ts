import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { requirePermission } from "@/lib/auth/permissions"
import { createDepartmentSchema } from "@/lib/validators/users"
import { createDepartment, listDepartments } from "@/server/db/departments"
import { listDepartmentsCached } from "@/server/db/cached/lookups"
import { invalidateAssetsCache } from "@/server/cache/invalidate"

export async function GET() {
  try {
    await requireSession()
    const rows = await listDepartmentsCached()
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    requirePermission(session, "manageDepartments")

    const body = createDepartmentSchema.parse(await request.json())
    const row = await createDepartment(body)
    invalidateAssetsCache()
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
