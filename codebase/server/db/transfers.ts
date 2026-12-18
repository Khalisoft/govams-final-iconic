import { alias } from "drizzle-orm/pg-core"
import { and, desc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { assertCustodianInDepartment } from "@/lib/assets/custodian"
import { assets, departments, transfers, users } from "@/lib/db/schema"
import { AppError } from "@/lib/errors/app-error"
import type { CreateTransferInput } from "@/lib/validators/transfers"

const fromDept = alias(departments, "from_dept")
const toDept = alias(departments, "to_dept")
const fromCustodianUser = alias(users, "from_custodian_user")
const toCustodianUser = alias(users, "to_custodian_user")
const initiatorUser = alias(users, "initiator_user")

const transferSelect = {
  id: transfers.id,
  assetId: transfers.assetId,
  assetName: assets.name,
  assetTag: assets.assetTag,
  fromDepartmentId: transfers.fromDepartmentId,
  fromDepartmentName: fromDept.name,
  toDepartmentId: transfers.toDepartmentId,
  toDepartmentName: toDept.name,
  fromCustodian: fromCustodianUser.name,
  toCustodian: toCustodianUser.name,
  initiatedBy: transfers.initiatedBy,
  initiatedByName: initiatorUser.name,
  receivedBy: transfers.receivedBy,
  reason: transfers.reason,
  status: transfers.status,
  createdAt: transfers.createdAt,
  updatedAt: transfers.updatedAt,
}

function transferQuery() {
  return db
    .select(transferSelect)
    .from(transfers)
    .innerJoin(assets, eq(transfers.assetId, assets.id))
    .innerJoin(fromDept, eq(transfers.fromDepartmentId, fromDept.id))
    .innerJoin(toDept, eq(transfers.toDepartmentId, toDept.id))
    .innerJoin(
      fromCustodianUser,
      eq(transfers.fromCustodianId, fromCustodianUser.id)
    )
    .innerJoin(toCustodianUser, eq(transfers.toCustodianId, toCustodianUser.id))
    .innerJoin(initiatorUser, eq(transfers.initiatedBy, initiatorUser.id))
}

export async function listTransfers() {
  return transferQuery().orderBy(desc(transfers.createdAt))
}

export async function getTransferById(id: string) {
  const [row] = await transferQuery()
    .where(eq(transfers.id, id))
    .limit(1)

  if (!row) {
    throw new AppError("NOT_FOUND", "Transfer not found", 404)
  }

  return row
}

export async function createTransfer(
  data: CreateTransferInput,
  initiatedBy: string
) {
  const [current] = await db
    .select()
    .from(assets)
    .where(eq(assets.id, data.assetId))
    .limit(1)

  if (!current) {
    throw new AppError("NOT_FOUND", "Asset not found", 404)
  }

  await assertCustodianInDepartment(data.toCustodianId, data.toDepartmentId)

  const [row] = await db
    .insert(transfers)
    .values({
      assetId: data.assetId,
      fromDepartmentId: current.departmentId,
      toDepartmentId: data.toDepartmentId,
      fromCustodianId: current.custodianId,
      toCustodianId: data.toCustodianId,
      initiatedBy,
      reason: data.reason,
      status: "pending",
    })
    .returning()

  return row
}

async function applyTransferCustodyToAsset(transferId: string) {
  const [transfer] = await db
    .select({
      assetId: transfers.assetId,
      toDepartmentId: transfers.toDepartmentId,
      toCustodianId: transfers.toCustodianId,
    })
    .from(transfers)
    .where(eq(transfers.id, transferId))
    .limit(1)

  if (!transfer) return

  await db
    .update(assets)
    .set({
      departmentId: transfer.toDepartmentId,
      custodianId: transfer.toCustodianId,
      updatedAt: new Date(),
    })
    .where(eq(assets.id, transfer.assetId))
}

export async function updateTransferStatus(
  id: string,
  status: "approved" | "rejected" | "completed",
  completedByUserId?: string
) {
  const transfer = await getTransferById(id)

  if (transfer.status === "rejected" || transfer.status === "completed") {
    throw new AppError("CONFLICT", "Transfer is already finalized", 409)
  }

  let receivedBy: string | null = transfer.receivedBy

  if (status === "completed") {
    if (!completedByUserId) {
      throw new AppError("VALIDATION", "Completing user is required", 400)
    }

    const [user] = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, completedByUserId))
      .limit(1)

    receivedBy = user?.name ?? null
  }

  const [row] = await db
    .update(transfers)
    .set({
      status,
      receivedBy,
      updatedAt: new Date(),
    })
    .where(eq(transfers.id, id))
    .returning()

  if (status === "approved" || status === "completed") {
    await applyTransferCustodyToAsset(id)
  }

  return row
}

export async function listTransfersByAsset(assetId: string) {
  return transferQuery()
    .where(eq(transfers.assetId, assetId))
    .orderBy(desc(transfers.createdAt))
}
