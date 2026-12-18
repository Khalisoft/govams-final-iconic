import { asc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { departments } from "@/lib/db/schema"

export async function listDepartments() {
  return db.select().from(departments).orderBy(asc(departments.name))
}

export async function getDepartmentById(id: string) {
  const [row] = await db
    .select()
    .from(departments)
    .where(eq(departments.id, id))
    .limit(1)
  return row ?? null
}

export async function createDepartment(data: { name: string; code: string }) {
  const [row] = await db.insert(departments).values(data).returning()
  return row
}

export async function updateDepartment(
  id: string,
  data: Partial<{ name: string; code: string }>
) {
  const [row] = await db
    .update(departments)
    .set(data)
    .where(eq(departments.id, id))
    .returning()
  return row
}

export async function deleteDepartment(id: string) {
  await db.delete(departments).where(eq(departments.id, id))
}
