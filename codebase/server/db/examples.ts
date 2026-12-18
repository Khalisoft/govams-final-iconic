import { desc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { examples } from "@/lib/db/schema"
import { AppError } from "@/lib/errors/app-error"
import type { CreateExampleInput } from "@/lib/validators/examples"

export async function listExamples() {
  return db.select().from(examples).orderBy(desc(examples.createdAt))
}

export async function getExampleById(id: string) {
  const [row] = await db
    .select()
    .from(examples)
    .where(eq(examples.id, id))
    .limit(1)

  if (!row) {
    throw new AppError("NOT_FOUND", "Example not found", 404)
  }

  return row
}

export async function createExample(data: CreateExampleInput) {
  const [row] = await db.insert(examples).values(data).returning()
  return row
}
