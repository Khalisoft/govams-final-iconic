import { asc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { assetCategories } from "@/lib/db/schema"

export async function listCategories() {
  return db.select().from(assetCategories).orderBy(asc(assetCategories.name))
}

export async function getCategoryById(id: string) {
  const [row] = await db
    .select()
    .from(assetCategories)
    .where(eq(assetCategories.id, id))
    .limit(1)
  return row ?? null
}
