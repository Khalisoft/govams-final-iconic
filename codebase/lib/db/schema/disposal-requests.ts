import { pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"

import { assets } from "./assets"
import { users } from "./users"

export const disposalStatusEnum = pgEnum("govams_disposal_status", [
  "pending_dept_head",
  "pending_admin",
  "approved",
  "rejected",
])

export const disposalRequests = pgTable("disposal_requests", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  assetId: text("asset_id")
    .notNull()
    .references(() => assets.id),
  reason: text("reason").notNull(),
  status: disposalStatusEnum("status").notNull().default("pending_dept_head"),
  requestedBy: text("requested_by")
    .notNull()
    .references(() => users.id),
  deptHeadApprovedBy: text("dept_head_approved_by"),
  adminApprovedBy: text("admin_approved_by"),
  disposalDate: timestamp("disposal_date", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type DisposalRequest = typeof disposalRequests.$inferSelect
export type NewDisposalRequest = typeof disposalRequests.$inferInsert
