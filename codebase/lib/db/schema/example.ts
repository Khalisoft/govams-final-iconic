import { pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"

/** Example table — replace with your domain schema. */
export const examples = pgTable("examples", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type Example = typeof examples.$inferSelect
export type NewExample = typeof examples.$inferInsert
