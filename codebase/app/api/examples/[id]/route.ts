import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { idSchema } from "@/lib/id"
import { getExampleByIdCached } from "@/server/db/cached/examples"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    idSchema.parse(id)
    const row = await getExampleByIdCached(id)
    return jsonSuccess(row)
  } catch (error) {
    return handleApiError(error)
  }
}
