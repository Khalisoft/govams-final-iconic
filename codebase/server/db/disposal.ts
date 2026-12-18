import { desc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { assets, disposalRequests, users } from "@/lib/db/schema"
import { AppError } from "@/lib/errors/app-error"
import type { CreateDisposalInput } from "@/lib/validators/disposal"

export async function listDisposalRequests() {
  return db
    .select({
      id: disposalRequests.id,
      assetId: disposalRequests.assetId,
      assetName: assets.name,
      assetTag: assets.assetTag,
      reason: disposalRequests.reason,
      status: disposalRequests.status,
      requestedBy: disposalRequests.requestedBy,
      requestedByName: users.name,
      deptHeadApprovedBy: disposalRequests.deptHeadApprovedBy,
      adminApprovedBy: disposalRequests.adminApprovedBy,
      disposalDate: disposalRequests.disposalDate,
      createdAt: disposalRequests.createdAt,
      updatedAt: disposalRequests.updatedAt,
    })
    .from(disposalRequests)
    .innerJoin(assets, eq(disposalRequests.assetId, assets.id))
    .innerJoin(users, eq(disposalRequests.requestedBy, users.id))
    .orderBy(desc(disposalRequests.createdAt))
}

export async function getDisposalById(id: string) {
  const [row] = await db
    .select({
      id: disposalRequests.id,
      assetId: disposalRequests.assetId,
      assetName: assets.name,
      assetTag: assets.assetTag,
      reason: disposalRequests.reason,
      status: disposalRequests.status,
      requestedBy: disposalRequests.requestedBy,
      requestedByName: users.name,
      deptHeadApprovedBy: disposalRequests.deptHeadApprovedBy,
      adminApprovedBy: disposalRequests.adminApprovedBy,
      disposalDate: disposalRequests.disposalDate,
      createdAt: disposalRequests.createdAt,
      updatedAt: disposalRequests.updatedAt,
    })
    .from(disposalRequests)
    .innerJoin(assets, eq(disposalRequests.assetId, assets.id))
    .innerJoin(users, eq(disposalRequests.requestedBy, users.id))
    .where(eq(disposalRequests.id, id))
    .limit(1)

  if (!row) {
    throw new AppError("NOT_FOUND", "Disposal request not found", 404)
  }

  return row
}

export async function createDisposalRequest(
  data: CreateDisposalInput,
  requestedBy: string
) {
  const [row] = await db
    .insert(disposalRequests)
    .values({
      assetId: data.assetId,
      reason: data.reason,
      requestedBy,
      status: "pending_dept_head",
    })
    .returning()

  await db
    .update(assets)
    .set({ status: "pending_disposal", updatedAt: new Date() })
    .where(eq(assets.id, data.assetId))

  return row
}

export async function updateDisposalRequest(
  id: string,
  action: "approve_dept_head" | "approve_admin" | "reject",
  approverName: string
) {
  const current = await getDisposalById(id)

  if (current.status === "approved" || current.status === "rejected") {
    throw new AppError("CONFLICT", "Disposal request is already finalized", 409)
  }

  const updates: {
    updatedAt: Date
    status?: "pending_dept_head" | "pending_admin" | "approved" | "rejected"
    deptHeadApprovedBy?: string
    adminApprovedBy?: string
    disposalDate?: Date
  } = {
    updatedAt: new Date(),
  }

  if (action === "reject") {
    updates.status = "rejected"
    await db
      .update(assets)
      .set({ status: "active", updatedAt: new Date() })
      .where(eq(assets.id, current.assetId))
  } else if (action === "approve_dept_head") {
    if (current.status !== "pending_dept_head") {
      throw new AppError("CONFLICT", "Invalid approval step", 409)
    }
    updates.status = "pending_admin"
    updates.deptHeadApprovedBy = approverName
  } else if (action === "approve_admin") {
    if (current.status !== "pending_admin") {
      throw new AppError("CONFLICT", "Department head approval required first", 409)
    }
    updates.status = "approved"
    updates.adminApprovedBy = approverName
    updates.disposalDate = new Date()
    await db
      .update(assets)
      .set({ status: "disposed", updatedAt: new Date() })
      .where(eq(assets.id, current.assetId))
  }

  const [row] = await db
    .update(disposalRequests)
    .set(updates)
    .where(eq(disposalRequests.id, id))
    .returning()

  return row
}
