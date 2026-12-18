import { jsonSuccess } from "@/lib/api/route-handler"

export async function GET() {
  return jsonSuccess({
    status: "ok",
    timestamp: new Date().toISOString(),
  })
}
