import { numeric, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"

import { assets } from "./assets"
import { users } from "./users"

export const maintenanceStatusEnum = pgEnum("govams_maintenance_status", [
  "open",
  "in_progress",
  "completed",
  "cancelled",
])

export const maintenancePriorityEnum = pgEnum("govams_maintenance_priority", [
  "low",
  "medium",
  "high",
  "critical",
])

export const maintenanceRequests = pgTable("maintenance_requests", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  assetId: text("asset_id")
    .notNull()
    .references(() => assets.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: maintenanceStatusEnum("status").notNull().default("open"),
  priority: maintenancePriorityEnum("priority").notNull().default("medium"),
  reportedBy: text("reported_by")
    .notNull()
    .references(() => users.id),
  assignedTo: text("assigned_to"),
  cost: numeric("cost", { precision: 14, scale: 2 }).default("0"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type MaintenanceRequest = typeof maintenanceRequests.$inferSelect
export type NewMaintenanceRequest = typeof maintenanceRequests.$inferInsert
