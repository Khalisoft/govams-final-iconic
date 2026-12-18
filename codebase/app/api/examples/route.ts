import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { createExampleSchema } from "@/lib/validators/examples"
import { invalidateExamplesCache } from "@/server/cache/invalidate"
import { listExamplesCached } from "@/server/db/cached/examples"
import { createExample } from "@/server/db/examples"

export async function GET() {
  try {
    const rows = await listExamplesCached()
    return jsonSuccess(rows)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const body = createExampleSchema.parse(await request.json())
    const row = await createExample(body)
    invalidateExamplesCache()
    return jsonSuccess(row, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
