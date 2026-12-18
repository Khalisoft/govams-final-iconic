import { pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"

import { assets } from "./assets"
import { departments } from "./departments"
import { users } from "./users"

export const transferStatusEnum = pgEnum("govams_transfer_status", [
  "pending",
  "approved",
  "rejected",
  "completed",
])

export const transfers = pgTable("transfers", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  assetId: text("asset_id")
    .notNull()
    .references(() => assets.id),
  fromDepartmentId: text("from_department_id")
    .notNull()
    .references(() => departments.id),
  toDepartmentId: text("to_department_id")
    .notNull()
    .references(() => departments.id),
  fromCustodianId: text("from_custodian_id")
    .notNull()
    .references(() => users.id),
  toCustodianId: text("to_custodian_id")
    .notNull()
    .references(() => users.id),
  initiatedBy: text("initiated_by")
    .notNull()
    .references(() => users.id),
  receivedBy: text("received_by"),
  reason: text("reason").notNull(),
  status: transferStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type Transfer = typeof transfers.$inferSelect
export type NewTransfer = typeof transfers.$inferInsert
