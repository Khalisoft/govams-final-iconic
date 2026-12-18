import { db } from "@/lib/db"
import { auditLogs } from "@/lib/db/schema"

export async function createAuditLog(input: {
  entityType: string
  entityId: string
  action: string
  userId: string
  metadata?: Record<string, unknown>
}) {
  await db.insert(auditLogs).values({
    entityType: input.entityType,
    entityId: input.entityId,
    action: input.action,
    userId: input.userId,
    metadata: input.metadata,
  })
}
