import type { UserRole } from "@/lib/auth/types"

export type DemoUser = {
  userId: string
  email: string
  password: string
  name: string
  role: UserRole
}

export const DEMO_USERS: DemoUser[] = [
  {
    userId: "demo_admin_001",
    email: "admin@katdict.gov.ng",
    password: "GovAMS2026!",
    name: "System Administrator",
    role: "administrator",
  },
  {
    userId: "demo_dept_head_001",
    email: "depthead@katdict.gov.ng",
    password: "GovAMS2026!",
    name: "Amina Yakubu",
    role: "department_head",
  },
  {
    userId: "demo_officer_001",
    email: "officer@katdict.gov.ng",
    password: "GovAMS2026!",
    name: "John Musa",
    role: "field_officer",
  },
  {
    userId: "demo_auditor_001",
    email: "auditor@katdict.gov.ng",
    password: "GovAMS2026!",
    name: "Fatima Bello",
    role: "auditor",
  },
]

/** @deprecated Use DEMO_USERS — kept for login help modal */
export const DEMO_CREDENTIALS = DEMO_USERS[0]
