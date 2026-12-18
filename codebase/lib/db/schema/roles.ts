import { boolean, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"
import type { RolePermissions } from "@/lib/auth/role-permissions"

export const govamsRoles = pgTable("govams_roles", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  permissions: jsonb("permissions").$type<RolePermissions>().notNull(),
  isSystem: boolean("is_system").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type GovamsRole = typeof govamsRoles.$inferSelect
export type NewGovamsRole = typeof govamsRoles.$inferInsert
