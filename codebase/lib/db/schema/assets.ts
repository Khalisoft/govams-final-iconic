import {
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"

import { assetCategories } from "./asset-categories"
import { departments } from "./departments"
import { users } from "./users"

export const assetStatusEnum = pgEnum("govams_asset_status", [
  "active",
  "maintenance",
  "disposed",
  "pending_disposal",
])

export const assets = pgTable("assets", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  assetTag: text("asset_tag").notNull().unique(),
  name: text("name").notNull(),
  serialNumber: text("serial_number").notNull(),
  categoryId: text("category_id")
    .notNull()
    .references(() => assetCategories.id),
  departmentId: text("department_id")
    .notNull()
    .references(() => departments.id),
  custodianId: text("custodian_id")
    .notNull()
    .references(() => users.id),
  status: assetStatusEnum("status").notNull().default("active"),
  procurementDate: timestamp("procurement_date", {
    withTimezone: true,
    mode: "date",
  }),
  monetaryValue: numeric("monetary_value", { precision: 14, scale: 2 })
    .notNull()
    .default("0"),
  location: text("location"),
  notes: text("notes"),
  imageUrl: text("image_url"),
  imageUrls: jsonb("image_urls").$type<string[]>().default([]),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type Asset = typeof assets.$inferSelect
export type NewAsset = typeof assets.$inferInsert
