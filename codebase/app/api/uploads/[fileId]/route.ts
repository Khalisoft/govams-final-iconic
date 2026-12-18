import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { getLinCdnFile } from "@/lib/cdn/upload"
import { idSchema } from "@/lib/id"

type RouteContext = {
  params: Promise<{ fileId: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { fileId } = await context.params
    idSchema.parse(fileId)

    const file = await getLinCdnFile(fileId)
    return jsonSuccess(file)
  } catch (error) {
    return handleApiError(error)
  }
}
