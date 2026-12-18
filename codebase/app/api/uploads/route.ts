import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { AppError } from "@/lib/errors/app-error"
import {
  listLinCdnFiles,
  uploadToLinCdn,
} from "@/lib/cdn/upload"
import { CDN_UPLOAD_FIELD } from "@/lib/cdn/constants"
import { cdnListQuerySchema } from "@/lib/validators/uploads"

export async function GET(request: Request) {
  try {
    await requireSession()
    const { searchParams } = new URL(request.url)
    const query = cdnListQuerySchema.parse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      q: searchParams.get("q") ?? undefined,
    })

    const result = await listLinCdnFiles(query)
    return jsonSuccess({ files: result.files })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    await requireSession()

    const formData = await request.formData()
    const files = [
      ...formData.getAll(CDN_UPLOAD_FIELD),
      ...formData.getAll("file"),
    ].filter((entry): entry is File => entry instanceof File)

    if (files.length === 0) {
      throw new AppError("VALIDATION_ERROR", "No files provided", 400)
    }

    const idempotencyKey = request.headers.get("Idempotency-Key") ?? undefined
    const result = await uploadToLinCdn(files, { idempotencyKey })

    return jsonSuccess(result, undefined, 201)
  } catch (error) {
    return handleApiError(error)
  }
}
