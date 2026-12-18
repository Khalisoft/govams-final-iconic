import type { Icon } from "@phosphor-icons/react"
import {
  BrainIcon,
  ChartLineUpIcon,
  ClipboardTextIcon,
  PackageIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  WrenchIcon,
} from "@phosphor-icons/react"

export type SystemSlide = {
  id: string
  title: string
  description: string
  icon: Icon
  highlights: string[]
}

export const systemSlides: SystemSlide[] = [
  {
    id: "overview",
    title: "Welcome to GovAMS",
    description:
      "Government Asset Management System for Katsina State — a unified platform to register, track, maintain, and audit public assets across agency units.",
    icon: PackageIcon,
    highlights: [
      "End-to-end asset lifecycle management",
      "Built for KATDICT and state agency units",
      "Secure, auditable, and role-aware access",
    ],
  },
  {
    id: "registration",
    title: "Asset Registration & Tracking",
    description:
      "Register assets by type, agency unit, and custodian. Every transfer between officers and units is recorded with a timestamped chain-of-custody log.",
    icon: ClipboardTextIcon,
    highlights: [
      "Categorize by type, agency unit, and custodian",
      "Transfer and assignment tracking",
      "Full chain-of-custody audit trail",
    ],
  },
  {
    id: "maintenance",
    title: "Maintenance & Disposal",
    description:
      "Log maintenance requests, track technician status, and monitor per-asset maintenance costs. Formal disposal workflows require multi-level authorization.",
    icon: WrenchIcon,
    highlights: [
      "Maintenance request logging and status updates",
      "Per-asset maintenance cost tracking",
      "Multi-level disposal authorization workflow",
    ],
  },
  {
    id: "identification",
    title: "QR Codes & Audit Reports",
    description:
      "Generate and print QR codes for physical asset identification. Produce audit reports and export them as PDF or Excel for compliance and review.",
    icon: QrCodeIcon,
    highlights: [
      "QR code generation and printing",
      "Audit report generation",
      "Export to PDF and Excel",
    ],
  },
  {
    id: "access",
    title: "Role-Based Access Control",
    description:
      "Granular permissions for field officers, unit heads, administrators, and auditors — ensuring each user sees only what their role allows.",
    icon: ShieldCheckIcon,
    highlights: [
      "Field officers, unit heads, admins, auditors",
      "Scoped permissions by role",
      "Secure session-based authentication",
    ],
  },
  {
    id: "ai",
    title: "AI-Powered Decision Support",
    description:
      "Intelligent tools that help you stay ahead of asset failures, optimize procurement, and surface insights through natural-language search.",
    icon: BrainIcon,
    highlights: [
      "Predictive maintenance and failure forecasting",
      "Repair vs. replace procurement recommendations",
      "Natural-language asset search via chat",
      "Continuous asset risk scoring and useful-life estimates",
      "AI-informed dashboard for asset health and cost trends",
    ],
  },
  {
    id: "dashboard",
    title: "Intelligent Dashboard",
    description:
      "A consolidated view of asset health, cost trends, and recommended actions — powered by AI insights to support timely, data-driven decisions.",
    icon: ChartLineUpIcon,
    highlights: [
      "Asset health at a glance",
      "Cost trend analysis",
      "Recommended actions and alerts",
      "Export-ready audit summaries",
    ],
  },
]
