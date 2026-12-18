import { and, eq } from "drizzle-orm"
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js"

import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import type * as schema from "@/lib/db/schema"
import { AppError } from "@/lib/errors/app-error"

type Db = PostgresJsDatabase<typeof schema>

export async function assertCustodianInDepartment(
  custodianId: string,
  departmentId: string,
  conn: Db = db
) {
  const [user] = await conn
    .select({ id: users.id, isActive: users.isActive })
    .from(users)
    .where(and(eq(users.id, custodianId), eq(users.departmentId, departmentId)))
    .limit(1)

  if (!user) {
    throw new AppError(
      "VALIDATION",
      "Selected custodian must belong to the chosen department",
      400
    )
  }

  if (!user.isActive) {
    throw new AppError("VALIDATION", "Selected custodian is inactive", 400)
  }

  return user
}
