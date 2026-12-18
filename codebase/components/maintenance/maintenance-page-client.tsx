"use client"

import { useEffect, useMemo, useState } from "react"
import { LightningIcon, PlusIcon } from "@phosphor-icons/react"
import type { ColumnDef } from "@tanstack/react-table"

import { DataTable } from "@/components/data/data-table"
import { FilterToolbar } from "@/components/data/filter-toolbar"
import { StatusPill } from "@/components/data/status-pill"
import { TabFilterGroup } from "@/components/data/tab-filter-group"
import { PageHeader } from "@/components/layout/page-header"
import { AiPredictedMaintenanceTable } from "@/components/maintenance/ai-predicted-maintenance-table"
import { MaintenanceIssueField } from "@/components/maintenance/maintenance-issue-field"
import { FormModal } from "@/components/modals/form-modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { SearchableSelect } from "@/components/ui/searchable-select"
import {
  isMaintenanceIssueComplete,
  maintenanceIssueTitle,
  resolveMaintenanceDescription,
} from "@/lib/maintenance/issue-presets"
import { computeAssetRisk } from "@/lib/ai/dummy"
import { canLogMaintenance, canManageAssets, isReadOnly } from "@/lib/auth/permissions"
import { formatCurrency, formatDate } from "@/lib/format"
import {
  getAiMaintenancePredictions,
  loadHandledAiMaintenanceIds,
  priorityForPrediction,
  saveHandledAiMaintenanceIds,
  type AiMaintenancePrediction,
} from "@/lib/maintenance/ai-predictions"
import {
  useCreateMaintenance,
  useUpdateMaintenance,
} from "@/hooks/mutations/use-maintenance-mutations"
import { useMaintenanceRequests } from "@/hooks/queries/use-maintenance"
import { useAssets } from "@/hooks/queries/use-assets"
import type { MaintenanceWithRelationsDto } from "@/lib/validators/maintenance"
import { useSession } from "@/hooks/use-session"

const STATUS_TABS = [
  { value: "all", label: "All requests" },
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  {
    value: "ai_predicted",
    label: "AI-predicted",
    icon: <LightningIcon className="size-3.5" weight="fill" />,
  },
] as const

export function MaintenancePageClient() {
  const { data: session } = useSession()
  const { data: requests, isLoading } = useMaintenanceRequests()
  const { data: assetsResult, isLoading: assetsLoading } = useAssets({ limit: 100 })
  const createMaintenance = useCreateMaintenance()
  const [createOpen, setCreateOpen] = useState(false)
  const [updateOpen, setUpdateOpen] = useState(false)
  const [selected, setSelected] =
    useState<MaintenanceWithRelationsDto | null>(null)
  const [tab, setTab] = useState("all")
  const [handledIds, setHandledIds] = useState<Set<string>>(new Set())
  const [approvingAssetId, setApprovingAssetId] = useState<string | null>(null)

  const [assetId, setAssetId] = useState("")
  const [issuePresetId, setIssuePresetId] = useState<string | null>(null)
  const [otherIssueTitle, setOtherIssueTitle] = useState("")
  const [otherIssueDescription, setOtherIssueDescription] = useState("")
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "critical">(
    "medium"
  )
  const [status, setStatus] = useState<
    "open" | "in_progress" | "completed" | "cancelled"
  >("in_progress")
  const [assignedTo, setAssignedTo] = useState("")
  const [cost, setCost] = useState("")

  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState<string>()

  const updateMaintenance = useUpdateMaintenance(selected?.id ?? "")

  const canCreate = session && !isReadOnly(session)
  const canUpdate = session && (canManageAssets(session) || canLogMaintenance(session))
  const canApproveAi = session && !isReadOnly(session) && canLogMaintenance(session)

  const canSubmitMaintenance =
    Boolean(assetId) &&
    isMaintenanceIssueComplete(
      issuePresetId,
      otherIssueDescription,
      otherIssueTitle
    )

  function resetCreateForm() {
    setAssetId("")
    setIssuePresetId(null)
    setOtherIssueTitle("")
    setOtherIssueDescription("")
    setPriority("medium")
  }

  function handleCreateOpenChange(open: boolean) {
    setCreateOpen(open)
    if (!open) resetCreateForm()
  }

  useEffect(() => {
    setHandledIds(loadHandledAiMaintenanceIds())
  }, [])

  const assetRiskMap = useMemo(() => {
    const map = new Map<string, boolean>()
    for (const asset of assetsResult?.data ?? []) {
      const risk = computeAssetRisk({
        procurementDate: asset.procurementDate,
        expectedLifeYears: asset.expectedLifeYears ?? 5,
      })
      map.set(asset.id, risk.level === "high")
    }
    return map
  }, [assetsResult?.data])

  const aiPredictions = useMemo(
    () =>
      getAiMaintenancePredictions(
        assetsResult?.data ?? [],
        requests ?? [],
        handledIds
      ),
    [assetsResult?.data, requests, handledIds]
  )

  const columns = useMemo<ColumnDef<MaintenanceWithRelationsDto>[]>(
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
        accessorKey: "title",
        header: "Issue",
        cell: ({ row }) => {
          const isAi = assetRiskMap.get(row.original.assetId)
          return (
            <div className="flex items-center gap-2">
              {isAi ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary uppercase">
                  <LightningIcon className="size-2.5" weight="fill" />
                  AI
                </span>
              ) : null}
              <span>{row.original.title}</span>
            </div>
          )
        },
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => <StatusPill status={row.original.priority} />,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        accessorKey: "cost",
        header: "Cost",
        cell: ({ row }) =>
          row.original.cost ? formatCurrency(row.original.cost) : "—",
      },
      {
        accessorKey: "createdAt",
        header: "Reported",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) =>
          canUpdate ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(event) => {
                event.stopPropagation()
                setSelected(row.original)
                setStatus(row.original.status)
                setAssignedTo(row.original.assignedTo ?? "")
                setCost(row.original.cost ?? "")
                setUpdateOpen(true)
              }}
            >
              Update
            </Button>
          ) : null,
      },
    ],
    [canUpdate, assetRiskMap]
  )

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (requests ?? []).filter((request) => {
      if (tab !== "all" && tab !== "ai_predicted" && request.status !== tab) {
        return false
      }
      if (priorityFilter && request.priority !== priorityFilter) return false
      if (!query) return true

      const haystack = [
        request.assetName,
        request.assetTag,
        request.title,
        request.description,
        request.reportedByName,
        request.assignedTo,
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(query)
    })
  }, [requests, search, tab, priorityFilter])

  function markHandled(assetId: string) {
    setHandledIds((current) => {
      const next = new Set(current)
      next.add(assetId)
      saveHandledAiMaintenanceIds(next)
      return next
    })
  }

  async function handleApprovePrediction(prediction: AiMaintenancePrediction) {
    setApprovingAssetId(prediction.assetId)
    try {
      await createMaintenance.mutateAsync({
        assetId: prediction.assetId,
        title: "AI-predicted maintenance",
        description: `${prediction.reason}. Approved from AI-predicted queue.`,
        priority: priorityForPrediction(prediction.riskLevel),
      })
      markHandled(prediction.assetId)
      setTab("open")
    } finally {
      setApprovingAssetId(null)
    }
  }

  function handleDismissPrediction(prediction: AiMaintenancePrediction) {
    markHandled(prediction.assetId)
  }

  async function handleCreate() {
    const title = maintenanceIssueTitle(issuePresetId, otherIssueTitle)
    const description = resolveMaintenanceDescription(
      issuePresetId,
      otherIssueDescription
    )
    await createMaintenance.mutateAsync({
      assetId,
      title,
      description,
      priority,
    })
    handleCreateOpenChange(false)
  }

  async function handleUpdate() {
    await updateMaintenance.mutateAsync({
      status,
      assignedTo: assignedTo || undefined,
      cost: cost ? Number(cost) : undefined,
    })
    setUpdateOpen(false)
  }

  return (
    <>
      <PageHeader
        title="Maintenance"
        description="Raise and track repair requests with cost visibility."
        actions={
          canCreate ? (
            <Button onClick={() => setCreateOpen(true)}>
              <PlusIcon className="size-4" />
              Raise request
            </Button>
          ) : null
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <TabFilterGroup
          value={tab}
          onChange={setTab}
          options={STATUS_TABS.map((item) => ({
            value: item.value,
            label: item.label,
            icon: "icon" in item ? item.icon : undefined,
          }))}
        />
        <div className="flex-1" />
        {tab !== "ai_predicted" ? (
          <Select
            value={priorityFilter ?? "all"}
            onValueChange={(value) =>
              setPriorityFilter(value === "all" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
        ) : null}
      </div>

      {tab === "ai_predicted" ? (
        <>
          <div className="mb-4">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search predicted assets by name or tag…"
              className="max-w-md"
            />
          </div>
          <AiPredictedMaintenanceTable
            predictions={aiPredictions.filter((prediction) => {
              const query = search.trim().toLowerCase()
              if (!query) return true
              return [prediction.assetName, prediction.assetTag, prediction.departmentName]
                .join(" ")
                .toLowerCase()
                .includes(query)
            })}
            isLoading={isLoading || assetsLoading}
            canApprove={Boolean(canApproveAi)}
            onApprove={handleApprovePrediction}
            onDismiss={handleDismissPrediction}
            pendingAssetId={approvingAssetId}
          />
        </>
      ) : (
        <>
          <FilterToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search by asset, issue, reporter, or assignee…"
          />

          <DataTable
            key={`${search}-${tab}-${priorityFilter}`}
            columns={columns}
            data={filteredRequests}
            isLoading={isLoading}
            emptyTitle="No maintenance requests"
          />
        </>
      )}

      <FormModal
        open={createOpen}
        onOpenChange={handleCreateOpenChange}
        title="Raise maintenance request"
        footer={
          <>
            <Button variant="outline" onClick={() => handleCreateOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createMaintenance.isPending || !canSubmitMaintenance}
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
          <MaintenanceIssueField
            presetId={issuePresetId}
            onPresetIdChange={setIssuePresetId}
            otherTitle={otherIssueTitle}
            onOtherTitleChange={setOtherIssueTitle}
            otherDescription={otherIssueDescription}
            onOtherDescriptionChange={setOtherIssueDescription}
          />
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={priority} onValueChange={(value) => setPriority(value as typeof priority)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </FormModal>

      <FormModal
        open={updateOpen}
        onOpenChange={setUpdateOpen}
        title="Update maintenance request"
        footer={
          <>
            <Button variant="outline" onClick={() => setUpdateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={updateMaintenance.isPending}>
              Save update
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="assigned-to">Assigned to</Label>
            <Input
              id="assigned-to"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cost">Cost (₦)</Label>
            <Input
              id="cost"
              type="number"
              min="0"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
            />
          </div>
        </div>
      </FormModal>
    </>
  )
}
