import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"

export const assetCategories = pgTable("asset_categories", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  name: text("name").notNull().unique(),
  expectedLifeYears: integer("expected_life_years").notNull().default(5),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type AssetCategory = typeof assetCategories.$inferSelect
export type NewAssetCategory = typeof assetCategories.$inferInsert
