"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { PlusIcon } from "@phosphor-icons/react"
import type { ColumnDef } from "@tanstack/react-table"

import { DataTable } from "@/components/data/data-table"
import { AnalyticsStrip } from "@/components/data/analytics-strip"
import { FilterToolbar } from "@/components/data/filter-toolbar"
import { StatusPill } from "@/components/data/status-pill"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { computeAssetRisk } from "@/lib/ai/dummy"
import { formatCurrency } from "@/lib/format"
import { useAssets } from "@/hooks/queries/use-assets"
import { useDashboardStats } from "@/hooks/queries/use-dashboard"
import { useCategories, useDepartments } from "@/hooks/queries/use-lookups"
import type { AssetWithRelationsDto } from "@/lib/validators/assets"

import { RegisterAssetModal } from "./register-asset-modal"

export function AssetsPageClient() {
  const router = useRouter()
  const [registerOpen, setRegisterOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [departmentId, setDepartmentId] = useState<string>()
  const [categoryId, setCategoryId] = useState<string>()
  const [status, setStatus] = useState<string>()
  const [page, setPage] = useState(1)

  const { data: departments } = useDepartments()
  const { data: categories } = useCategories()
  const { data: stats } = useDashboardStats()
  const { data: result, isLoading } = useAssets({
    q: search || undefined,
    departmentId,
    categoryId,
    status: status as AssetWithRelationsDto["status"] | undefined,
    page,
    limit: 5,
  })

  const columns = useMemo<ColumnDef<AssetWithRelationsDto>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Asset",
        cell: ({ row }) => (
          <div>
            <Link
              href={`/dashboard/assets/${row.original.id}`}
              className="font-medium hover:underline"
              onClick={(event) => event.stopPropagation()}
            >
              {row.original.name}
            </Link>
            <p className="font-mono text-xs text-muted-foreground">
              {row.original.assetTag}
            </p>
          </div>
        ),
      },
      { accessorKey: "categoryName", header: "Category" },
      { accessorKey: "departmentName", header: "Department" },
      { accessorKey: "custodianName", header: "Custodian" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        id: "aiRisk",
        header: "AI Risk",
        cell: ({ row }) => {
          const risk = computeAssetRisk({
            procurementDate: row.original.procurementDate,
            expectedLifeYears: row.original.expectedLifeYears ?? 5,
          })
          return (
            <div className="flex items-center gap-2">
              <StatusPill status={risk.level} />
              <span className="font-mono text-[11px] text-muted-foreground">
                {risk.remainingMonths} mo
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: "monetaryValue",
        header: "Value",
        cell: ({ row }) => (
          <span className="font-mono">{formatCurrency(row.original.monetaryValue)}</span>
        ),
      },
    ],
    []
  )

  const totalPages = result?.meta?.totalPages ?? 1

  return (
    <>
      <PageHeader
        title="Asset Registry"
        actions={
          <>
            <Button variant="outline" disabled title="Bulk QR export coming soon">
              Bulk QR export
            </Button>
            <Button onClick={() => setRegisterOpen(true)}>
            <PlusIcon className="size-4" />
            Register asset
            </Button>
          </>
        }
      />

      <AnalyticsStrip
        metrics={[
          { label: "Total assets", value: stats?.totalAssets ?? result?.meta?.total ?? 0 },
          { label: "Active", value: stats?.activeAssets ?? "—" },
          { label: "Maintenance", value: stats?.underMaintenance ?? "—" },
          { label: "Pending disposal", value: stats?.pendingDisposal ?? "—" },
          {
            label: "Departments",
            value: stats?.departmentCount ?? departments?.length ?? 0,
          },
        ]}
      />

      <FilterToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        searchPlaceholder="Search by name, serial, or custodian…"
        filters={[
          {
            key: "department",
            label: "Department",
            value: departmentId,
            options:
              departments?.map((item) => ({
                label: item.name,
                value: item.id,
              })) ?? [],
            onChange: (value) => {
              setDepartmentId(value)
              setPage(1)
            },
          },
          {
            key: "category",
            label: "Category",
            value: categoryId,
            options:
              categories?.map((item) => ({
                label: item.name,
                value: item.id,
              })) ?? [],
            onChange: (value) => {
              setCategoryId(value)
              setPage(1)
            },
          },
          {
            key: "status",
            label: "Status",
            value: status,
            options: [
              { label: "Active", value: "active" },
              { label: "Maintenance", value: "maintenance" },
              { label: "Pending disposal", value: "pending_disposal" },
              { label: "Disposed", value: "disposed" },
            ],
            onChange: (value) => {
              setStatus(value)
              setPage(1)
            },
          },
        ]}
      />

      <DataTable
        columns={columns}
        data={result?.data ?? []}
        isLoading={isLoading}
        onRowClick={(row) => router.push(`/dashboard/assets/${row.id}`)}
        pagination="server"
        page={page}
        total={result?.meta?.total ?? 0}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <RegisterAssetModal open={registerOpen} onOpenChange={setRegisterOpen} />
    </>
  )
}
