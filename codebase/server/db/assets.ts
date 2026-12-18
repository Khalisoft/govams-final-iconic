import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  or,
  sql,
} from "drizzle-orm"

import { db } from "@/lib/db"
import { assertCustodianInDepartment } from "@/lib/assets/custodian"
import { getAssetImageUrls, serializeAssetImages } from "@/lib/assets/images"
import { generateNextAssetSerialNumber } from "@/lib/assets/serial-number"
import {
  assetCategories,
  assets,
  departments,
  disposalRequests,
  maintenanceRequests,
  transfers,
  users,
} from "@/lib/db/schema"
import { AppError } from "@/lib/errors/app-error"
import type {
  CreateAssetInput,
  ListAssetsQuery,
  UpdateAssetInput,
} from "@/lib/validators/assets"

function buildAssetTag(name: string, serialNumber: string) {
  const prefix = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 3).toUpperCase())
    .join("-")
  const suffix = serialNumber.replace(/[^a-zA-Z0-9]/g, "").slice(-4).toUpperCase()
  return `${prefix || "AST"}-${suffix || "0000"}`
}

function buildAssetConditions(query: ListAssetsQuery) {
  const conditions = []

  if (query.q) {
    const pattern = `%${query.q}%`
    conditions.push(
      or(
        ilike(assets.name, pattern),
        ilike(assets.serialNumber, pattern),
        ilike(users.name, pattern),
        ilike(assets.assetTag, pattern)
      )
    )
  }

  if (query.departmentId) {
    conditions.push(eq(assets.departmentId, query.departmentId))
  }

  if (query.categoryId) {
    conditions.push(eq(assets.categoryId, query.categoryId))
  }

  if (query.status) {
    conditions.push(eq(assets.status, query.status))
  }

  return conditions.length > 0 ? and(...conditions) : undefined
}

function getSortOrder(sort: ListAssetsQuery["sort"]) {
  switch (sort) {
    case "name:asc":
      return asc(assets.name)
    case "name:desc":
      return desc(assets.name)
    case "monetaryValue:desc":
      return desc(assets.monetaryValue)
    case "createdAt:asc":
      return asc(assets.createdAt)
    default:
      return desc(assets.createdAt)
  }
}

const assetSelect = {
  id: assets.id,
  assetTag: assets.assetTag,
  name: assets.name,
  serialNumber: assets.serialNumber,
  categoryId: assets.categoryId,
  departmentId: assets.departmentId,
  custodianId: assets.custodianId,
  custodianName: users.name,
  status: assets.status,
  procurementDate: assets.procurementDate,
  monetaryValue: assets.monetaryValue,
  location: assets.location,
  notes: assets.notes,
  imageUrl: assets.imageUrl,
  imageUrls: assets.imageUrls,
  createdAt: assets.createdAt,
  updatedAt: assets.updatedAt,
  categoryName: assetCategories.name,
  departmentName: departments.name,
  expectedLifeYears: assetCategories.expectedLifeYears,
}

function assetFrom() {
  return db
    .select(assetSelect)
    .from(assets)
    .leftJoin(assetCategories, eq(assets.categoryId, assetCategories.id))
    .leftJoin(departments, eq(assets.departmentId, departments.id))
    .leftJoin(users, eq(assets.custodianId, users.id))
}

export async function listAssets(query: ListAssetsQuery) {
  const where = buildAssetConditions(query)
  const offset = (query.page - 1) * query.limit

  const [rows, totalResult] = await Promise.all([
    assetFrom()
      .where(where)
      .orderBy(getSortOrder(query.sort))
      .limit(query.limit)
      .offset(offset),
    db
      .select({ total: count() })
      .from(assets)
      .leftJoin(users, eq(assets.custodianId, users.id))
      .where(where),
  ])

  return {
    rows,
    total: totalResult[0]?.total ?? 0,
  }
}

export async function getAssetById(id: string) {
  const [row] = await assetFrom().where(eq(assets.id, id)).limit(1)

  if (!row) {
    throw new AppError("NOT_FOUND", "Asset not found", 404)
  }

  return row
}

export async function createAsset(data: CreateAssetInput) {
  return db.transaction(async (tx) => {
    await assertCustodianInDepartment(data.custodianId, data.departmentId, tx)

    const serialNumber = await generateNextAssetSerialNumber(tx)
    const assetTag = buildAssetTag(data.name, serialNumber)
    const images = serializeAssetImages(
      data.imageUrls?.length
        ? data.imageUrls
        : data.imageUrl
          ? [data.imageUrl]
          : []
    )

    const [row] = await tx
      .insert(assets)
      .values({
        assetTag,
        name: data.name,
        serialNumber,
        categoryId: data.categoryId,
        departmentId: data.departmentId,
        custodianId: data.custodianId,
        procurementDate: data.procurementDate,
        monetaryValue: data.monetaryValue.toFixed(2),
        location: data.location,
        notes: data.notes,
        imageUrl: images.imageUrl,
        imageUrls: images.imageUrls,
      })
      .returning()

    return row
  })
}

export async function updateAsset(id: string, data: UpdateAssetInput) {
  if (data.custodianId !== undefined && data.departmentId !== undefined) {
    await assertCustodianInDepartment(data.custodianId, data.departmentId)
  } else if (data.custodianId !== undefined) {
    const current = await getAssetById(id)
    await assertCustodianInDepartment(data.custodianId, current.departmentId)
  } else if (data.departmentId !== undefined) {
    const current = await getAssetById(id)
    await assertCustodianInDepartment(current.custodianId, data.departmentId)
  }

  const imagePatch =
    data.imageUrls !== undefined
      ? serializeAssetImages(data.imageUrls)
      : data.imageUrl !== undefined
        ? serializeAssetImages(data.imageUrl ? [data.imageUrl] : [])
        : null

  const [row] = await db
    .update(assets)
    .set({
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.departmentId !== undefined
        ? { departmentId: data.departmentId }
        : {}),
      ...(data.custodianId !== undefined ? { custodianId: data.custodianId } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.procurementDate !== undefined
        ? { procurementDate: data.procurementDate }
        : {}),
      ...(data.monetaryValue !== undefined
        ? { monetaryValue: data.monetaryValue.toFixed(2) }
        : {}),
      ...(data.location !== undefined ? { location: data.location } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
      ...(imagePatch
        ? { imageUrl: imagePatch.imageUrl, imageUrls: imagePatch.imageUrls }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(assets.id, id))
    .returning()

  if (!row) {
    throw new AppError("NOT_FOUND", "Asset not found", 404)
  }

  return row
}

export async function findSimilarAssets(name?: string, serialNumber?: string) {
  const conditions = []

  if (serialNumber) {
    conditions.push(ilike(assets.serialNumber, serialNumber.trim()))
  }

  if (name) {
    conditions.push(ilike(assets.name, `%${name.trim()}%`))
  }

  if (conditions.length === 0) {
    return []
  }

  return db
    .select({
      id: assets.id,
      assetTag: assets.assetTag,
      name: assets.name,
      serialNumber: assets.serialNumber,
      departmentName: departments.name,
    })
    .from(assets)
    .leftJoin(departments, eq(assets.departmentId, departments.id))
    .where(or(...conditions))
    .limit(5)
}

export async function getDashboardStats() {
  const [
    statusCounts,
    departmentBreakdown,
    recentAssets,
    pendingTransfers,
    openMaintenance,
    pendingDisposalRequests,
    departmentTotal,
  ] = await Promise.all([
    db
      .select({
        status: assets.status,
        count: count(),
      })
      .from(assets)
      .groupBy(assets.status),
    db
      .select({
        departmentId: departments.id,
        departmentName: departments.name,
        count: count(assets.id),
      })
      .from(departments)
      .leftJoin(assets, eq(assets.departmentId, departments.id))
      .groupBy(departments.id, departments.name)
      .orderBy(desc(count(assets.id))),
    db
      .select({
        id: assets.id,
        assetTag: assets.assetTag,
        name: assets.name,
        status: assets.status,
        createdAt: assets.createdAt,
        departmentName: departments.name,
      })
      .from(assets)
      .leftJoin(departments, eq(assets.departmentId, departments.id))
      .orderBy(desc(assets.createdAt))
      .limit(8),
    db
      .select({ count: count() })
      .from(transfers)
      .where(eq(transfers.status, "pending")),
    db
      .select({ count: count() })
      .from(maintenanceRequests)
      .where(
        or(
          eq(maintenanceRequests.status, "open"),
          eq(maintenanceRequests.status, "in_progress")
        )
      ),
    db
      .select({ count: count() })
      .from(disposalRequests)
      .where(
        or(
          eq(disposalRequests.status, "pending_dept_head"),
          eq(disposalRequests.status, "pending_admin")
        )
      ),
    db.select({ count: count() }).from(departments),
  ])

  const statusMap = Object.fromEntries(
    statusCounts.map((row) => [row.status, row.count])
  )

  const totalAssets = statusCounts.reduce((sum, row) => sum + row.count, 0)

  return {
    totalAssets,
    activeAssets: statusMap.active ?? 0,
    underMaintenance: statusMap.maintenance ?? 0,
    pendingDisposal: statusMap.pending_disposal ?? 0,
    disposed: statusMap.disposed ?? 0,
    departmentCount: departmentTotal[0]?.count ?? 0,
    pendingTransfers: pendingTransfers[0]?.count ?? 0,
    openMaintenance: openMaintenance[0]?.count ?? 0,
    pendingDisposalRequests: pendingDisposalRequests[0]?.count ?? 0,
    byDepartment: departmentBreakdown.map((row) => ({
      departmentId: row.departmentId,
      departmentName: row.departmentName,
      count: row.count,
    })),
    recentAssets: recentAssets.map((row) => ({
      id: row.id,
      assetTag: row.assetTag,
      name: row.name,
      departmentName: row.departmentName ?? "—",
      status: row.status,
      createdAt: row.createdAt,
    })),
  }
}

export async function getNavCounts() {
  const stats = await getDashboardStats()
  return {
    assets: stats.totalAssets,
    transfers: stats.pendingTransfers,
    maintenance: stats.openMaintenance,
    disposal: stats.pendingDisposalRequests,
  }
}

export async function searchAssetsForAi(query: string) {
  const pattern = `%${query}%`
  return db
    .select({
      id: assets.id,
      assetTag: assets.assetTag,
      name: assets.name,
      custodianName: users.name,
      location: assets.location,
      status: assets.status,
      departmentName: departments.name,
    })
    .from(assets)
    .leftJoin(departments, eq(assets.departmentId, departments.id))
    .leftJoin(users, eq(assets.custodianId, users.id))
    .where(
      or(
        ilike(assets.name, pattern),
        ilike(assets.assetTag, pattern),
        ilike(users.name, pattern),
        ilike(assets.serialNumber, pattern)
      )
    )
    .limit(10)
}

export async function getAssetMaintenanceTotal(assetId: string) {
  const [result] = await db
    .select({
      total: sql<string>`coalesce(sum(${maintenanceRequests.cost}), 0)`,
      count: count(),
    })
    .from(maintenanceRequests)
    .where(
      and(
        eq(maintenanceRequests.assetId, assetId),
        eq(maintenanceRequests.status, "completed")
      )
    )

  return {
    totalCost: Number(result?.total ?? 0),
    requestCount: result?.count ?? 0,
  }
}

export { getAssetImageUrls }
