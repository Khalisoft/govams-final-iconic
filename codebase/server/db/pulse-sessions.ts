import { and, desc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { pulseChatSessions } from "@/lib/db/schema"
import { AppError } from "@/lib/errors/app-error"
import { generateId } from "@/lib/id"
import type {
  CreatePulseSessionInput,
  PulseChatSessionDto,
  UpdatePulseSessionInput,
} from "@/lib/validators/pulse-sessions"

const MAX_SESSIONS_PER_USER = 30

function toDto(row: typeof pulseChatSessions.$inferSelect): PulseChatSessionDto {
  return {
    id: row.id,
    title: row.title,
    createdAt: row.createdAt.getTime(),
    updatedAt: row.updatedAt.getTime(),
    messages: row.messages ?? [],
  }
}

export async function listPulseSessionsByUser(userId: string) {
  const rows = await db
    .select()
    .from(pulseChatSessions)
    .where(eq(pulseChatSessions.userId, userId))
    .orderBy(desc(pulseChatSessions.updatedAt))
    .limit(MAX_SESSIONS_PER_USER)

  return rows.map(toDto)
}

export async function getPulseSessionForUser(id: string, userId: string) {
  const [row] = await db
    .select()
    .from(pulseChatSessions)
    .where(
      and(eq(pulseChatSessions.id, id), eq(pulseChatSessions.userId, userId))
    )
    .limit(1)

  if (!row) {
    throw new AppError("NOT_FOUND", "Pulse chat not found", 404)
  }

  return toDto(row)
}

export async function createPulseSession(
  userId: string,
  input: CreatePulseSessionInput
) {
  const id = input.id ?? generateId()
  const messages = input.messages ?? []
  const title = input.title ?? "New chat"

  const [row] = await db
    .insert(pulseChatSessions)
    .values({
      id,
      userId,
      title,
      messages,
    })
    .returning()

  await trimOldPulseSessions(userId)

  return toDto(row)
}

export async function updatePulseSession(
  id: string,
  userId: string,
  input: UpdatePulseSessionInput
) {
  const existing = await getPulseSessionForUser(id, userId)

  const [row] = await db
    .update(pulseChatSessions)
    .set({
      title: input.title ?? existing.title,
      messages: input.messages ?? existing.messages,
      updatedAt: new Date(),
    })
    .where(
      and(eq(pulseChatSessions.id, id), eq(pulseChatSessions.userId, userId))
    )
    .returning()

  if (!row) {
    throw new AppError("NOT_FOUND", "Pulse chat not found", 404)
  }

  return toDto(row)
}

async function trimOldPulseSessions(userId: string) {
  const rows = await db
    .select({ id: pulseChatSessions.id })
    .from(pulseChatSessions)
    .where(eq(pulseChatSessions.userId, userId))
    .orderBy(desc(pulseChatSessions.updatedAt))

  const stale = rows.slice(MAX_SESSIONS_PER_USER)
  if (stale.length === 0) return

  for (const row of stale) {
    await db
      .delete(pulseChatSessions)
      .where(
        and(
          eq(pulseChatSessions.id, row.id),
          eq(pulseChatSessions.userId, userId)
        )
      )
  }
}
