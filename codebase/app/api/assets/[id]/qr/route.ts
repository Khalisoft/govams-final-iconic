import { handleApiError, jsonSuccess } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { idSchema } from "@/lib/id"
import { getAssetById } from "@/server/db/assets"
import QRCode from "qrcode"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { id } = await context.params
    idSchema.parse(id)
    await getAssetById(id)

    const url = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard/assets/${id}`
    const svg = await QRCode.toString(url, { type: "svg", margin: 1, width: 256 })

    return new Response(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=3600",
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}
