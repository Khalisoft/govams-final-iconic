import { pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"

export const departments = pgTable("departments", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type Department = typeof departments.$inferSelect
export type NewDepartment = typeof departments.$inferInsert
