"use client"

import { useMemo, useState } from "react"
import { PlusIcon } from "@phosphor-icons/react"
import type { ColumnDef } from "@tanstack/react-table"

import { DataTable } from "@/components/data/data-table"
import { FilterToolbar } from "@/components/data/filter-toolbar"
import { StatusPill } from "@/components/data/status-pill"
import { TabFilterGroup } from "@/components/data/tab-filter-group"
import { PageHeader } from "@/components/layout/page-header"
import { ConfirmDialog } from "@/components/modals/form-modal"
import { FormModal } from "@/components/modals/form-modal"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { TransferReasonField } from "@/components/transfers/transfer-reason-field"
import { canApproveTransfers, isReadOnly } from "@/lib/auth/permissions"
import { formatDate } from "@/lib/format"
import { useCreateTransfer, useUpdateTransferStatus } from "@/hooks/mutations/use-transfer-mutations"
import { useTransfers } from "@/hooks/queries/use-transfers"
import { useAssets } from "@/hooks/queries/use-assets"
import { useDepartments } from "@/hooks/queries/use-lookups"
import { useUsers } from "@/hooks/mutations/use-settings-mutations"
import type { TransferWithRelationsDto } from "@/lib/validators/transfers"
import {
  filterUsersByDepartment,
  toUserSelectOptions,
} from "@/lib/users/select-options"
import { useSession } from "@/hooks/use-session"
import {
  isTransferReasonComplete,
  resolveTransferReason,
} from "@/lib/transfers/reasons"

export function TransfersPageClient() {
  const { data: session } = useSession()
  const { data: transfers, isLoading } = useTransfers()
  const { data: assetsResult } = useAssets({ limit: 100 })
  const { data: departments } = useDepartments()
  const { data: users } = useUsers()
  const createTransfer = useCreateTransfer()
  const updateTransfer = useUpdateTransferStatus()

  const [createOpen, setCreateOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedTransfer, setSelectedTransfer] =
    useState<TransferWithRelationsDto | null>(null)
  const [confirmAction, setConfirmAction] = useState<
    "approved" | "rejected" | "completed"
  >("approved")

  const [assetId, setAssetId] = useState("")
  const [toDepartmentId, setToDepartmentId] = useState("")
  const [toCustodianId, setToCustodianId] = useState("")
  const [reasonPresetId, setReasonPresetId] = useState<string | null>(null)
  const [otherReason, setOtherReason] = useState("")

  const resolvedReason = useMemo(
    () => resolveTransferReason(reasonPresetId, otherReason),
    [reasonPresetId, otherReason]
  )

  const canSubmitTransfer =
    Boolean(assetId && toDepartmentId && toCustodianId) &&
    isTransferReasonComplete(reasonPresetId, otherReason)

  function resetCreateForm() {
    setAssetId("")
    setToDepartmentId("")
    setToCustodianId("")
    setReasonPresetId(null)
    setOtherReason("")
  }

  function handleCreateOpenChange(open: boolean) {
    setCreateOpen(open)
    if (!open) resetCreateForm()
  }

  const [search, setSearch] = useState("")
  const [tab, setTab] = useState("all")
  const [departmentId, setDepartmentId] = useState<string>()

  const canCreate = session && !isReadOnly(session)
  const canApprove = session && canApproveTransfers(session)
  const departmentUsers = useMemo(
    () => filterUsersByDepartment(users, toDepartmentId),
    [users, toDepartmentId]
  )

  const columns = useMemo<ColumnDef<TransferWithRelationsDto>[]>(
    () => [
      {
        accessorKey: "assetName",
        header: "Asset",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.assetName}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {row.original.assetTag}
            </p>
          </div>
        ),
      },
      {
        id: "route",
        header: "Route",
        cell: ({ row }) =>
          `${row.original.fromDepartmentName} → ${row.original.toDepartmentName}`,
      },
      {
        id: "custodians",
        header: "Custody handoff",
        cell: ({ row }) =>
          `${row.original.fromCustodian} → ${row.original.toCustodian}`,
      },
      {
        accessorKey: "initiatedByName",
        header: "Initiated by",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) =>
          canApprove && row.original.status === "pending" ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={(event) => {
                  event.stopPropagation()
                  setSelectedTransfer(row.original)
                  setConfirmAction("approved")
                  setConfirmOpen(true)
                }}
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={(event) => {
                  event.stopPropagation()
                  setSelectedTransfer(row.original)
                  setConfirmAction("rejected")
                  setConfirmOpen(true)
                }}
              >
                Reject
              </Button>
            </div>
          ) : canApprove && row.original.status === "approved" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(event) => {
                event.stopPropagation()
                setSelectedTransfer(row.original)
                setConfirmAction("completed")
                setConfirmOpen(true)
              }}
            >
              Complete
            </Button>
          ) : null,
      },
    ],
    [canApprove]
  )

  const filteredTransfers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (transfers ?? []).filter((transfer) => {
      if (tab !== "all" && transfer.status !== tab) return false
      if (departmentId && transfer.toDepartmentId !== departmentId) return false
      if (!query) return true

      const haystack = [
        transfer.assetName,
        transfer.assetTag,
        transfer.fromCustodian,
        transfer.toCustodian,
        transfer.fromDepartmentName,
        transfer.toDepartmentName,
        transfer.initiatedByName,
        transfer.reason,
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(query)
    })
  }, [transfers, search, tab, departmentId])

  async function handleCreate() {
    await createTransfer.mutateAsync({
      assetId,
      toDepartmentId,
      toCustodianId,
      reason: resolvedReason,
    })
    handleCreateOpenChange(false)
  }

  async function handleConfirm() {
    if (!selectedTransfer) return
    await updateTransfer.mutateAsync({
      id: selectedTransfer.id,
      status: confirmAction,
      assetId: selectedTransfer.assetId,
    })
    setConfirmOpen(false)
    setSelectedTransfer(null)
  }

  return (
    <>
      <PageHeader
        title="Transfers"
        description="Track custody movement between agency units and officers."
        actions={
          canCreate ? (
            <Button onClick={() => setCreateOpen(true)}>
              <PlusIcon className="size-4" />
              New transfer
            </Button>
          ) : null
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <TabFilterGroup
          value={tab}
          onChange={setTab}
          options={[
            { value: "all", label: "All" },
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
            { value: "completed", label: "Completed" },
          ]}
        />
      </div>

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by asset, custodian, agency unit, or reason…"
        filters={[
          {
            key: "department",
            label: "Agency unit",
            value: departmentId,
            options:
              departments?.map((item) => ({
                label: item.name,
                value: item.id,
              })) ?? [],
            onChange: setDepartmentId,
          },
        ]}
      />

      <DataTable
        key={`${search}-${tab}-${departmentId}`}
        columns={columns}
        data={filteredTransfers}
        isLoading={isLoading}
        emptyTitle="No transfer requests"
      />

      <FormModal
        open={createOpen}
        onOpenChange={handleCreateOpenChange}
        title="New transfer"
        description="Initiate a custody transfer for an asset."
        footer={
          <>
            <Button variant="outline" onClick={() => handleCreateOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createTransfer.isPending || !canSubmitTransfer}
            >
              Submit transfer
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Asset</Label>
            <SearchableSelect
              options={(assetsResult?.data ?? []).map((asset) => ({
                label: asset.name,
                value: asset.id,
                description: asset.assetTag,
              }))}
              value={assetId || undefined}
              onValueChange={(v) => setAssetId(v ?? "")}
              allowClear={false}
            />
          </div>
          <div className="space-y-2">
            <Label>To agency unit</Label>
            <SearchableSelect
              options={(departments ?? []).map((d) => ({
                label: d.name,
                value: d.id,
              }))}
              value={toDepartmentId || undefined}
              onValueChange={(value) => {
                setToDepartmentId(value ?? "")
                setToCustodianId("")
              }}
              allowClear={false}
            />
          </div>
          <div className="space-y-2">
            <Label>Receiving custodian</Label>
            <SearchableSelect
              options={toUserSelectOptions(departmentUsers)}
              value={toCustodianId || undefined}
              onValueChange={(v) => setToCustodianId(v ?? "")}
              allowClear={false}
              disabled={!toDepartmentId}
              placeholder={toDepartmentId ? "Select custodian…" : "Select department first"}
            />
          </div>
          <TransferReasonField
            presetId={reasonPresetId}
            onPresetIdChange={setReasonPresetId}
            otherText={otherReason}
            onOtherTextChange={setOtherReason}
            otherTextareaId="transfer-reason-other"
          />
        </div>
      </FormModal>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Update transfer"
        description={`Confirm ${confirmAction} for ${selectedTransfer?.assetName ?? "this transfer"}.`}
        confirmLabel={confirmAction}
        destructive={confirmAction === "rejected"}
        onConfirm={handleConfirm}
        isLoading={updateTransfer.isPending}
      />
    </>
  )
}
