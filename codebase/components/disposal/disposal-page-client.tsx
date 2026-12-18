"use client"

import { useMemo, useState } from "react"
import { PlusIcon } from "@phosphor-icons/react"
import type { ColumnDef } from "@tanstack/react-table"

import { DataTable } from "@/components/data/data-table"
import { FilterToolbar } from "@/components/data/filter-toolbar"
import { StatusPill } from "@/components/data/status-pill"
import { TabFilterGroup } from "@/components/data/tab-filter-group"
import { PageHeader } from "@/components/layout/page-header"
import { ConfirmDialog, FormModal } from "@/components/modals/form-modal"
import { DisposalReasonField } from "@/components/disposal/disposal-reason-field"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { SearchableSelect } from "@/components/ui/searchable-select"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { canApproveDisposal, isReadOnly } from "@/lib/auth/permissions"
import { formatDate } from "@/lib/format"
import {
  useCreateDisposal,
  useUpdateDisposal,
} from "@/hooks/mutations/use-disposal-mutations"
import { useDisposalRequests } from "@/hooks/queries/use-disposal"
import { useAssets } from "@/hooks/queries/use-assets"
import type { DisposalWithRelationsDto } from "@/lib/validators/disposal"
import {
  isDisposalReasonComplete,
  resolveDisposalReason,
} from "@/lib/disposal/reasons"
import { useSession } from "@/hooks/use-session"

export function DisposalPageClient() {
  const { data: session } = useSession()
  const { data: requests, isLoading } = useDisposalRequests()
  const { data: assetsResult } = useAssets({ limit: 100 })
  const createDisposal = useCreateDisposal()

  const [createOpen, setCreateOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selected, setSelected] = useState<DisposalWithRelationsDto | null>(null)
  const [action, setAction] = useState<
    "approve_dept_head" | "approve_admin" | "reject"
  >("approve_dept_head")

  const [assetId, setAssetId] = useState("")
  const [reasonPresetId, setReasonPresetId] = useState<string | null>(null)
  const [otherReason, setOtherReason] = useState("")

  const resolvedReason = resolveDisposalReason(reasonPresetId, otherReason)
  const canSubmitDisposal =
    Boolean(assetId) && isDisposalReasonComplete(reasonPresetId, otherReason)

  function resetCreateForm() {
    setAssetId("")
    setReasonPresetId(null)
    setOtherReason("")
  }

  function handleCreateOpenChange(open: boolean) {
    setCreateOpen(open)
    if (!open) resetCreateForm()
  }

  const [search, setSearch] = useState("")
  const [tab, setTab] = useState("all")

  const updateDisposal = useUpdateDisposal(selected?.id ?? "")

  const canCreate = session && !isReadOnly(session)
  const canApprove = session && canApproveDisposal(session)

  const columns = useMemo<ColumnDef<DisposalWithRelationsDto>[]>(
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
      { accessorKey: "reason", header: "Reason" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        accessorKey: "requestedByName",
        header: "Requested by",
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
          canApprove &&
          (row.original.status === "pending_dept_head" ||
            row.original.status === "pending_admin") ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={(event) => {
                  event.stopPropagation()
                  setSelected(row.original)
                  setAction(
                    row.original.status === "pending_dept_head"
                      ? "approve_dept_head"
                      : "approve_admin"
                  )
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
                  setSelected(row.original)
                  setAction("reject")
                  setConfirmOpen(true)
                }}
              >
                Reject
              </Button>
            </div>
          ) : null,
      },
    ],
    [canApprove]
  )

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (requests ?? []).filter((request) => {
      if (tab === "pending") {
        if (
          request.status !== "pending_dept_head" &&
          request.status !== "pending_admin"
        ) {
          return false
        }
      } else if (tab === "approved" && request.status !== "approved") {
        return false
      } else if (tab === "rejected" && request.status !== "rejected") {
        return false
      }

      if (!query) return true

      const haystack = [
        request.assetName,
        request.assetTag,
        request.reason,
        request.requestedByName,
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(query)
    })
  }, [requests, search, tab])

  async function handleCreate() {
    await createDisposal.mutateAsync({ assetId, reason: resolvedReason })
    handleCreateOpenChange(false)
  }

  async function handleConfirm() {
    await updateDisposal.mutateAsync(action)
    setConfirmOpen(false)
    setSelected(null)
  }

  return (
    <>
      <PageHeader
        title="Disposal"
        description="Formal decommission workflow with multi-level authorization."
        actions={
          canCreate ? (
            <Button onClick={() => setCreateOpen(true)}>
              <PlusIcon className="size-4" />
              Request disposal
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
          ]}
        />
      </div>

      <FilterToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by asset, reason, or requester…"
      />

      <DataTable
        key={`${search}-${tab}`}
        columns={columns}
        data={filteredRequests}
        isLoading={isLoading}
        emptyTitle="No disposal requests"
      />

      {selected ? (
        <Accordion type="single" collapsible className="mt-6">
          <AccordionItem value="timeline">
            <AccordionTrigger>
              Approval timeline · {selected.assetName}
            </AccordionTrigger>
            <AccordionContent className="space-y-2 text-sm">
              <p>Requested by {selected.requestedByName}</p>
              <p>
                Department head: {selected.deptHeadApprovedBy ?? "Pending"}
              </p>
              <p>Administrator: {selected.adminApprovedBy ?? "Pending"}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : null}

      <FormModal
        open={createOpen}
        onOpenChange={handleCreateOpenChange}
        title="Request disposal"
        footer={
          <>
            <Button variant="outline" onClick={() => handleCreateOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createDisposal.isPending || !canSubmitDisposal}
            >
              Submit request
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
          <DisposalReasonField
            presetId={reasonPresetId}
            onPresetIdChange={setReasonPresetId}
            otherText={otherReason}
            onOtherTextChange={setOtherReason}
            otherTextareaId="disposal-reason-other"
          />
        </div>
      </FormModal>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm disposal action"
        description={`Apply ${action.replace(/_/g, " ")} for ${selected?.assetName ?? "this asset"}.`}
        confirmLabel="Confirm"
        destructive={action === "reject"}
        onConfirm={handleConfirm}
        isLoading={updateDisposal.isPending}
      />
    </>
  )
}
