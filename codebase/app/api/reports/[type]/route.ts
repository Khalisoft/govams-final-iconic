import { handleApiError } from "@/lib/api/route-handler"
import { requireSession } from "@/lib/auth/session"
import { listAssets } from "@/server/db/assets"
import { listDisposalRequests } from "@/server/db/disposal"
import { listMaintenanceRequests } from "@/server/db/maintenance"
import { listTransfers } from "@/server/db/transfers"
import { z } from "zod"

const reportQuerySchema = z.object({
  format: z.enum(["pdf", "xlsx"]).default("xlsx"),
})

type RouteContext = { params: Promise<{ type: string }> }

function toCsv(rows: Record<string, unknown>[]) {
  if (rows.length === 0) return ""
  const headers = Object.keys(rows[0])
  const lines = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((header) => `"${String(row[header] ?? "").replace(/"/g, '""')}"`)
        .join(",")
    ),
  ]
  return lines.join("\n")
}

function toSimplePdf(title: string, rows: Record<string, unknown>[]) {
  const lines = rows
    .slice(0, 50)
    .map((row) => Object.values(row).join(" | "))
    .join("\n")
  return `%PDF-1.1
1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj
2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj
3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj
4 0 obj<< /Length ${200 + lines.length} >>stream
BT /F1 12 Tf 50 740 Td (${title}) Tj 0 -20 Td (${lines.replace(/\(/g, "\\(").slice(0, 2000)}) Tj ET
endstream endobj
5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000114 00000 n 
0000000280 00000 n 
0000000500 00000 n 
trailer<< /Root 1 0 R /Size 6 >>
startxref
600
%%EOF`
}

async function getReportRows(type: string) {
  switch (type) {
    case "assets": {
      const { rows } = await listAssets({ page: 1, limit: 1000, sort: "createdAt:desc" })
      return rows.map((row) => ({
        assetTag: row.assetTag,
        name: row.name,
        serialNumber: row.serialNumber,
        category: row.categoryName,
        department: row.departmentName,
        custodian: row.custodianName,
        status: row.status,
        value: row.monetaryValue,
      }))
    }
    case "transfers": {
      const rows = await listTransfers()
      return rows.map((row) => ({
        asset: row.assetName,
        from: row.fromDepartmentName,
        to: row.toDepartmentName,
        status: row.status,
        reason: row.reason,
        date: row.createdAt.toISOString(),
      }))
    }
    case "maintenance": {
      const rows = await listMaintenanceRequests()
      return rows.map((row) => ({
        asset: row.assetName,
        title: row.title,
        status: row.status,
        priority: row.priority,
        cost: row.cost,
        date: row.createdAt.toISOString(),
      }))
    }
    case "disposal": {
      const rows = await listDisposalRequests()
      return rows.map((row) => ({
        asset: row.assetName,
        reason: row.reason,
        status: row.status,
        requestedBy: row.requestedByName,
        date: row.createdAt.toISOString(),
      }))
    }
    default:
      return []
  }
}

export async function GET(request: Request, context: RouteContext) {
  try {
    await requireSession()
    const { type } = await context.params
    const { searchParams } = new URL(request.url)
    const { format } = reportQuerySchema.parse(
      Object.fromEntries(searchParams.entries())
    )

    const rows = await getReportRows(type)
    const title = `GovAMS ${type} report`

    if (format === "pdf") {
      const pdf = toSimplePdf(title, rows)
      return new Response(pdf, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${type}-report.pdf"`,
        },
      })
    }

    const csv = toCsv(rows)
    return new Response(csv, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${type}-report.xlsx"`,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}
