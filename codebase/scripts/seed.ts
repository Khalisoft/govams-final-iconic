import "dotenv/config"

import { db } from "@/lib/db"
import { formatAssetSerial, buildSerialPrefix } from "@/lib/assets/serial-number"
import {
  assetCategories,
  assets,
  departments,
  disposalRequests,
  govamsRoles,
  maintenanceRequests,
  transfers,
  users,
} from "@/lib/db/schema"
import { DEMO_USERS } from "@/lib/auth/demo-credentials"
import { DEFAULT_SYSTEM_ROLES } from "@/lib/auth/role-permissions"
import { hashPassword } from "@/lib/auth/password"

const DEPARTMENTS = [
  { id: "dept_katdict", name: "KATDICT", code: "KAT" },
  { id: "dept_finance", name: "Department of Finance", code: "FIN" },
  { id: "dept_hr", name: "Human Resources", code: "HR" },
  { id: "dept_it", name: "Information Technology", code: "IT" },
  { id: "dept_admin", name: "Administration", code: "ADM" },
  { id: "dept_legal", name: "Legal Services", code: "LEG" },
  { id: "dept_planning", name: "Planning & Budget", code: "PLN" },
  { id: "dept_procurement", name: "Procurement", code: "PRO" },
  { id: "dept_records", name: "Records & Archives", code: "REC" },
  { id: "dept_security", name: "Security", code: "SEC" },
  { id: "dept_transport", name: "Transport", code: "TRN" },
  { id: "dept_works", name: "Works & Maintenance", code: "WRK" },
  { id: "dept_health", name: "Health & Safety", code: "HLT" },
  { id: "dept_comm", name: "Communications", code: "COM" },
]

const CATEGORIES = [
  { id: "cat_laptop", name: "Laptop", expectedLifeYears: 5 },
  { id: "cat_desktop", name: "Desktop", expectedLifeYears: 6 },
  { id: "cat_printer", name: "Printer", expectedLifeYears: 7 },
  { id: "cat_generator", name: "Generator", expectedLifeYears: 10 },
  { id: "cat_vehicle", name: "Vehicle", expectedLifeYears: 12 },
  { id: "cat_furniture", name: "Furniture", expectedLifeYears: 15 },
  { id: "cat_ac", name: "Air Conditioner", expectedLifeYears: 8 },
  { id: "cat_network", name: "Network Equipment", expectedLifeYears: 6 },
]

const SERIAL_PREFIX = buildSerialPrefix()

function seedSerial(sequence: number) {
  return formatAssetSerial(SERIAL_PREFIX, sequence)
}

const SAMPLE_ASSETS = [
  {
    id: "asset_elitebook_001",
    assetTag: "HP-ELI-0001",
    name: "HP EliteBook 840 G8",
    serialNumber: seedSerial(1),
    categoryId: "cat_laptop",
    departmentId: "dept_katdict",
    custodianId: "demo_dept_head_001",
    status: "active" as const,
    procurementDate: new Date("2022-03-15"),
    monetaryValue: "480000.00",
    location: "HQ Block A, Room 204",
  },
  {
    id: "asset_generator_005",
    assetTag: "GEN-KAT-0002",
    name: "Generator 05",
    serialNumber: seedSerial(2),
    categoryId: "cat_generator",
    departmentId: "dept_finance",
    custodianId: "demo_officer_001",
    status: "active" as const,
    procurementDate: new Date("2019-06-01"),
    monetaryValue: "2500000.00",
    location: "Finance Annex, Yard B",
  },
  {
    id: "asset_printer_012",
    assetTag: "HP-PRN-0003",
    name: "HP LaserJet Pro M404",
    serialNumber: seedSerial(3),
    categoryId: "cat_printer",
    departmentId: "dept_hr",
    custodianId: "demo_auditor_001",
    status: "maintenance" as const,
    procurementDate: new Date("2020-11-20"),
    monetaryValue: "185000.00",
    location: "HR Office, Floor 2",
  },
  {
    id: "asset_vehicle_003",
    assetTag: "TOY-HIL-0004",
    name: "Toyota Hilux — Fleet 03",
    serialNumber: seedSerial(4),
    categoryId: "cat_vehicle",
    departmentId: "dept_transport",
    custodianId: "demo_officer_001",
    status: "active" as const,
    procurementDate: new Date("2018-04-10"),
    monetaryValue: "12500000.00",
    location: "Transport Pool",
  },
  {
    id: "asset_ac_008",
    assetTag: "LG-SPL-0005",
    name: "LG Split AC 2HP",
    serialNumber: seedSerial(5),
    categoryId: "cat_ac",
    departmentId: "dept_it",
    custodianId: "demo_officer_001",
    status: "active" as const,
    procurementDate: new Date("2021-08-05"),
    monetaryValue: "320000.00",
    location: "Server Room",
  },
]

const CUSTODIAN_IDS = [
  "demo_dept_head_001",
  "demo_officer_001",
  "demo_auditor_001",
  "demo_admin_001",
]

function buildExtraAssets() {
  const names = [
    "Dell OptiPlex 7090",
    "Lenovo ThinkPad T14",
    "Canon imageRUNNER",
    "Cisco Switch 48-port",
    "Executive Desk Set",
    "Conference Table",
    "HP ProBook 450",
    "Standby Generator 2KVA",
    "Toyota Corolla — Fleet 07",
    "Sharp Multifunction Printer",
    "Ergonomic Office Chair",
    "Filing Cabinet 4-drawer",
    "MacBook Air M2",
    "UPS 3KVA",
    "Projector Epson EB-X06",
    "Metal Detector Gate",
    "Fire Extinguisher Set",
    "Water Dispenser",
    "Photocopier Ricoh IM",
    "Network Rack Cabinet",
    "HP EliteDesk 800",
    "Samsung Monitor 27",
    "Binding Machine",
    "Shredder Heavy Duty",
    "Air Purifier",
  ]

  const deptIds = DEPARTMENTS.map((d) => d.id)
  const catIds = CATEGORIES.map((c) => c.id)
  const statuses = ["active", "active", "active", "maintenance", "active"] as const

  return names.map((name, index) => ({
    assetTag: `AST-${String(index + 100).padStart(4, "0")}`,
    name,
    serialNumber: seedSerial(6 + index),
    categoryId: catIds[index % catIds.length],
    departmentId: deptIds[index % deptIds.length],
    custodianId: CUSTODIAN_IDS[index % CUSTODIAN_IDS.length],
    status: statuses[index % statuses.length],
    procurementDate: new Date(2017 + (index % 8), index % 12, 1 + (index % 28)),
    monetaryValue: String(150000 + index * 25000),
    location: `Block ${String.fromCharCode(65 + (index % 4))}, Room ${100 + index}`,
  }))
}

async function seed() {
  console.log("Seeding GovAMS database...")

  await db.delete(disposalRequests)
  await db.delete(maintenanceRequests)
  await db.delete(transfers)
  await db.delete(assets)
  await db.delete(users)
  await db.delete(assetCategories)
  await db.delete(departments)
  await db.delete(govamsRoles)

  await db.insert(govamsRoles).values(
    DEFAULT_SYSTEM_ROLES.map((role) => ({
      id: role.id,
      code: role.code,
      name: role.name,
      permissions: role.permissions,
      isSystem: role.isSystem,
    }))
  )

  await db.insert(departments).values(DEPARTMENTS)
  await db.insert(assetCategories).values(CATEGORIES)

  await db.insert(users).values(
    await Promise.all(
      DEMO_USERS.map(async (user) => ({
        id: user.userId,
        name: user.name,
        email: user.email,
        role: user.role,
        departmentId: "dept_katdict",
        passwordHash: await hashPassword(user.password),
        isActive: true,
      }))
    )
  )

  const allAssets = [...SAMPLE_ASSETS, ...buildExtraAssets()]
  await db.insert(assets).values(allAssets)

  await db.insert(transfers).values([
    {
      id: "transfer_001",
      assetId: "asset_elitebook_001",
      fromDepartmentId: "dept_it",
      toDepartmentId: "dept_katdict",
      fromCustodianId: "demo_officer_001",
      toCustodianId: "demo_dept_head_001",
      initiatedBy: "demo_admin_001",
      reason: "Officer reassignment to HQ",
      status: "pending",
    },
    {
      id: "transfer_002",
      assetId: "asset_ac_008",
      fromDepartmentId: "dept_it",
      toDepartmentId: "dept_admin",
      fromCustodianId: "demo_officer_001",
      toCustodianId: "demo_dept_head_001",
      initiatedBy: "demo_officer_001",
      reason: "AC relocation to admin block",
      status: "approved",
    },
  ])

  await db.insert(maintenanceRequests).values([
    {
      id: "maint_001",
      assetId: "asset_printer_012",
      title: "Paper jam and fuser error",
      description: "Printer stops mid-job with error E05.",
      status: "in_progress",
      priority: "high",
      reportedBy: "demo_officer_001",
      assignedTo: "Works Technician",
      cost: "45000.00",
    },
    {
      id: "maint_002",
      assetId: "asset_generator_005",
      title: "Routine service overdue",
      description: "Quarterly generator service due.",
      status: "open",
      priority: "medium",
      reportedBy: "demo_dept_head_001",
    },
  ])

  await db.insert(disposalRequests).values([
    {
      id: "disposal_001",
      assetId: "asset_vehicle_003",
      reason: "High mileage and repeated repair costs",
      status: "pending_dept_head",
      requestedBy: "demo_officer_001",
    },
  ])

  console.log(`Seeded ${DEPARTMENTS.length} departments, ${CATEGORIES.length} categories, ${allAssets.length} assets.`)
  process.exit(0)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
