import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { generateId } from "@/lib/id"

import { users } from "./users"

export type PulseChatMessageRecord = {
  id: string
  role: "user" | "assistant"
  content: string
  structured?: Record<string, unknown>
}

export const pulseChatSessions = pgTable("pulse_chat_sessions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => generateId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull().default("New chat"),
  messages: jsonb("messages")
    .$type<PulseChatMessageRecord[]>()
    .notNull()
    .default([]),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type PulseChatSessionRow = typeof pulseChatSessions.$inferSelect
export type NewPulseChatSessionRow = typeof pulseChatSessions.$inferInsert
