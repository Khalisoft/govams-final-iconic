import { desc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { assets, maintenanceRequests, users } from "@/lib/db/schema"
import { AppError } from "@/lib/errors/app-error"
import type {
  CreateMaintenanceInput,
  UpdateMaintenanceInput,
} from "@/lib/validators/maintenance"

export async function listMaintenanceRequests() {
  return db
    .select({
      id: maintenanceRequests.id,
      assetId: maintenanceRequests.assetId,
      assetName: assets.name,
      assetTag: assets.assetTag,
      title: maintenanceRequests.title,
      description: maintenanceRequests.description,
      status: maintenanceRequests.status,
      priority: maintenanceRequests.priority,
      reportedBy: maintenanceRequests.reportedBy,
      reportedByName: users.name,
      assignedTo: maintenanceRequests.assignedTo,
      cost: maintenanceRequests.cost,
      completedAt: maintenanceRequests.completedAt,
      createdAt: maintenanceRequests.createdAt,
      updatedAt: maintenanceRequests.updatedAt,
    })
    .from(maintenanceRequests)
    .innerJoin(assets, eq(maintenanceRequests.assetId, assets.id))
    .innerJoin(users, eq(maintenanceRequests.reportedBy, users.id))
    .orderBy(desc(maintenanceRequests.createdAt))
}

export async function getMaintenanceById(id: string) {
  const [row] = await db
    .select({
      id: maintenanceRequests.id,
      assetId: maintenanceRequests.assetId,
      assetName: assets.name,
      assetTag: assets.assetTag,
      title: maintenanceRequests.title,
      description: maintenanceRequests.description,
      status: maintenanceRequests.status,
      priority: maintenanceRequests.priority,
      reportedBy: maintenanceRequests.reportedBy,
      reportedByName: users.name,
      assignedTo: maintenanceRequests.assignedTo,
      cost: maintenanceRequests.cost,
      completedAt: maintenanceRequests.completedAt,
      createdAt: maintenanceRequests.createdAt,
      updatedAt: maintenanceRequests.updatedAt,
    })
    .from(maintenanceRequests)
    .innerJoin(assets, eq(maintenanceRequests.assetId, assets.id))
    .innerJoin(users, eq(maintenanceRequests.reportedBy, users.id))
    .where(eq(maintenanceRequests.id, id))
    .limit(1)

  if (!row) {
    throw new AppError("NOT_FOUND", "Maintenance request not found", 404)
  }

  return row
}

export async function createMaintenanceRequest(
  data: CreateMaintenanceInput,
  reportedBy: string
) {
  const [row] = await db
    .insert(maintenanceRequests)
    .values({
      assetId: data.assetId,
      title: data.title,
      description: data.description,
      priority: data.priority,
      reportedBy,
    })
    .returning()

  await db
    .update(assets)
    .set({ status: "maintenance", updatedAt: new Date() })
    .where(eq(assets.id, data.assetId))

  return row
}

export async function updateMaintenanceRequest(
  id: string,
  data: UpdateMaintenanceInput
) {
  const current = await getMaintenanceById(id)

  const [row] = await db
    .update(maintenanceRequests)
    .set({
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.assignedTo !== undefined ? { assignedTo: data.assignedTo } : {}),
      ...(data.cost !== undefined ? { cost: data.cost.toFixed(2) } : {}),
      ...(data.status === "completed"
        ? { completedAt: new Date() }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(maintenanceRequests.id, id))
    .returning()

  if (data.status === "completed") {
    await db
      .update(assets)
      .set({ status: "active", updatedAt: new Date() })
      .where(eq(assets.id, current.assetId))
  }

  return row
}

export async function listMaintenanceByAsset(assetId: string) {
  return db
    .select({
      id: maintenanceRequests.id,
      title: maintenanceRequests.title,
      description: maintenanceRequests.description,
      status: maintenanceRequests.status,
      priority: maintenanceRequests.priority,
      cost: maintenanceRequests.cost,
      createdAt: maintenanceRequests.createdAt,
      completedAt: maintenanceRequests.completedAt,
    })
    .from(maintenanceRequests)
    .where(eq(maintenanceRequests.assetId, assetId))
    .orderBy(desc(maintenanceRequests.createdAt))
}
