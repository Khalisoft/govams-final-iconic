import { desc, ilike } from "drizzle-orm"
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js"

import { assets } from "@/lib/db/schema"
import type * as schema from "@/lib/db/schema"

type Db = PostgresJsDatabase<typeof schema>

export function buildSerialPrefix(date = new Date()) {
  const year = date.getFullYear() % 100
  return `KDCT/ASS/${String(year).padStart(2, "0")}`
}

export function formatAssetSerial(prefix: string, sequence: number) {
  return `${prefix}/${String(sequence).padStart(4, "0")}`
}

export async function generateNextAssetSerialNumber(db: Db, date = new Date()) {
  const prefix = buildSerialPrefix(date)
  const pattern = `${prefix}/%`

  const [latest] = await db
    .select({ serialNumber: assets.serialNumber })
    .from(assets)
    .where(ilike(assets.serialNumber, pattern))
    .orderBy(desc(assets.serialNumber))
    .limit(1)

  if (!latest) {
    return formatAssetSerial(prefix, 1)
  }

  const suffix = latest.serialNumber.split("/").pop()
  const current = Number.parseInt(suffix ?? "0", 10)
  return formatAssetSerial(prefix, Number.isFinite(current) ? current + 1 : 1)
}
