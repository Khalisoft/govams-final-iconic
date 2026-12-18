"use client"

import { useMemo, useState } from "react"

import { FormModal } from "@/components/modals/form-modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { TransferReasonField } from "@/components/transfers/transfer-reason-field"
import { DisposalReasonField } from "@/components/disposal/disposal-reason-field"
import { MaintenanceIssueField } from "@/components/maintenance/maintenance-issue-field"
import { useCreateTransfer } from "@/hooks/mutations/use-transfer-mutations"
import { useCreateMaintenance } from "@/hooks/mutations/use-maintenance-mutations"
import { useCreateDisposal } from "@/hooks/mutations/use-disposal-mutations"
import { useUpdateAsset } from "@/hooks/mutations/use-asset-mutations"
import { useDepartments, useCategories } from "@/hooks/queries/use-lookups"
import { useUsers } from "@/hooks/mutations/use-settings-mutations"
import type { AssetWithRelationsDto } from "@/lib/validators/assets"
import { AssetImagesField } from "@/components/assets/asset-images-field"
import { getAssetImageUrls } from "@/lib/assets/images"
import {
  filterUsersByDepartment,
  toUserSelectOptions,
} from "@/lib/users/select-options"
import {
  isTransferReasonComplete,
  resolveTransferReason,
} from "@/lib/transfers/reasons"
import {
  isDisposalReasonComplete,
  resolveDisposalReason,
} from "@/lib/disposal/reasons"
import {
  isMaintenanceIssueComplete,
  maintenanceIssueTitle,
  resolveMaintenanceDescription,
} from "@/lib/maintenance/issue-presets"

type AssetActionModalsProps = {
  asset: AssetWithRelationsDto
  transferOpen: boolean
  onTransferOpenChange: (open: boolean) => void
  maintenanceOpen: boolean
  onMaintenanceOpenChange: (open: boolean) => void
  disposalOpen: boolean
  onDisposalOpenChange: (open: boolean) => void
  editOpen: boolean
  onEditOpenChange: (open: boolean) => void
}

export function AssetActionModals({
  asset,
  transferOpen,
  onTransferOpenChange,
  maintenanceOpen,
  onMaintenanceOpenChange,
  disposalOpen,
  onDisposalOpenChange,
  editOpen,
  onEditOpenChange,
}: AssetActionModalsProps) {
  return (
    <>
      <TransferModal
        asset={asset}
        open={transferOpen}
        onOpenChange={onTransferOpenChange}
      />
      <MaintenanceModal
        asset={asset}
        open={maintenanceOpen}
        onOpenChange={onMaintenanceOpenChange}
      />
      <DisposalModal
        asset={asset}
        open={disposalOpen}
        onOpenChange={onDisposalOpenChange}
      />
      <EditAssetModal asset={asset} open={editOpen} onOpenChange={onEditOpenChange} />
    </>
  )
}

function TransferModal({
  asset,
  open,
  onOpenChange,
}: {
  asset: AssetWithRelationsDto
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { data: departments } = useDepartments()
  const { data: users } = useUsers()
  const createTransfer = useCreateTransfer()
  const [toDepartmentId, setToDepartmentId] = useState<string>()
  const [toCustodianId, setToCustodianId] = useState("")
  const [reasonPresetId, setReasonPresetId] = useState<string | null>(null)
  const [otherReason, setOtherReason] = useState("")
  const departmentUsers = useMemo(
    () => filterUsersByDepartment(users, toDepartmentId),
    [users, toDepartmentId]
  )

  const resolvedReason = resolveTransferReason(reasonPresetId, otherReason)
  const canSubmit =
    Boolean(toDepartmentId && toCustodianId) &&
    isTransferReasonComplete(reasonPresetId, otherReason)

  function handleOpenChange(open: boolean) {
    onOpenChange(open)
    if (!open) {
      setToDepartmentId(undefined)
      setToCustodianId("")
      setReasonPresetId(null)
      setOtherReason("")
    }
  }

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Transfer asset"
      description={`Initiate custody transfer for ${asset.name}`}
      footer={
        <>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (!toDepartmentId || !canSubmit) return
              await createTransfer.mutateAsync({
                assetId: asset.id,
                toDepartmentId,
                toCustodianId,
                reason: resolvedReason,
              })
              handleOpenChange(false)
            }}
            disabled={createTransfer.isPending || !canSubmit}
          >
            Submit transfer
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="space-y-2">
          <Label>To department</Label>
          <SearchableSelect
            options={(departments ?? []).map((d) => ({
              label: d.name,
              value: d.id,
            }))}
            value={toDepartmentId}
            onValueChange={(value) => {
              setToDepartmentId(value)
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
          otherTextareaId="asset-transfer-reason-other"
        />
      </div>
    </FormModal>
  )
}

function MaintenanceModal({
  asset,
  open,
  onOpenChange,
}: {
  asset: AssetWithRelationsDto
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createMaintenance = useCreateMaintenance()
  const [issuePresetId, setIssuePresetId] = useState<string | null>(null)
  const [otherIssueTitle, setOtherIssueTitle] = useState("")
  const [otherIssueDescription, setOtherIssueDescription] = useState("")

  const canSubmit = isMaintenanceIssueComplete(
    issuePresetId,
    otherIssueDescription,
    otherIssueTitle
  )

  function handleOpenChange(next: boolean) {
    onOpenChange(next)
    if (!next) {
      setIssuePresetId(null)
      setOtherIssueTitle("")
      setOtherIssueDescription("")
    }
  }

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Log maintenance"
      footer={
        <>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (!canSubmit) return
              await createMaintenance.mutateAsync({
                assetId: asset.id,
                title: maintenanceIssueTitle(issuePresetId, otherIssueTitle),
                description: resolveMaintenanceDescription(
                  issuePresetId,
                  otherIssueDescription
                ),
                priority: "medium",
              })
              handleOpenChange(false)
            }}
            disabled={!canSubmit || createMaintenance.isPending}
          >
            Raise request
          </Button>
        </>
      }
    >
      <MaintenanceIssueField
        presetId={issuePresetId}
        onPresetIdChange={setIssuePresetId}
        otherTitle={otherIssueTitle}
        onOtherTitleChange={setOtherIssueTitle}
        otherDescription={otherIssueDescription}
        onOtherDescriptionChange={setOtherIssueDescription}
        otherTitleId="asset-maint-title-other"
        otherDescriptionId="asset-maint-desc-other"
      />
    </FormModal>
  )
}

function DisposalModal({
  asset,
  open,
  onOpenChange,
}: {
  asset: AssetWithRelationsDto
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createDisposal = useCreateDisposal()
  const [reasonPresetId, setReasonPresetId] = useState<string | null>(null)
  const [otherReason, setOtherReason] = useState("")

  const resolvedReason = resolveDisposalReason(reasonPresetId, otherReason)
  const canSubmit = isDisposalReasonComplete(reasonPresetId, otherReason)

  function handleOpenChange(next: boolean) {
    onOpenChange(next)
    if (!next) {
      setReasonPresetId(null)
      setOtherReason("")
    }
  }

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Request disposal"
      footer={
        <>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (!canSubmit) return
              await createDisposal.mutateAsync({
                assetId: asset.id,
                reason: resolvedReason,
              })
              handleOpenChange(false)
            }}
            disabled={!canSubmit || createDisposal.isPending}
          >
            Submit request
          </Button>
        </>
      }
    >
      <DisposalReasonField
        presetId={reasonPresetId}
        onPresetIdChange={setReasonPresetId}
        otherText={otherReason}
        onOtherTextChange={setOtherReason}
        otherTextareaId="asset-disposal-reason-other"
      />
    </FormModal>
  )
}

function EditAssetModal({
  asset,
  open,
  onOpenChange,
}: {
  asset: AssetWithRelationsDto
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { data: departments } = useDepartments()
  const { data: categories } = useCategories()
  const { data: users } = useUsers()
  const updateAsset = useUpdateAsset(asset.id)

  const [name, setName] = useState(asset.name)
  const [categoryId, setCategoryId] = useState(asset.categoryId)
  const [departmentId, setDepartmentId] = useState(asset.departmentId)
  const [custodianId, setCustodianId] = useState(asset.custodianId)
  const [location, setLocation] = useState(asset.location ?? "")
  const [notes, setNotes] = useState(asset.notes ?? "")
  const [imageUrls, setImageUrls] = useState<string[]>(() =>
    getAssetImageUrls(asset)
  )
  const [isUploadingImages, setIsUploadingImages] = useState(false)
  const departmentUsers = useMemo(
    () => filterUsersByDepartment(users, departmentId),
    [users, departmentId]
  )

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title="Edit asset"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              await updateAsset.mutateAsync({
                name,
                categoryId,
                departmentId,
                custodianId,
                location: location || undefined,
                notes: notes || undefined,
                imageUrls,
              })
              onOpenChange(false)
            }}
            disabled={updateAsset.isPending || isUploadingImages}
          >
            Save changes
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <AssetImagesField
          value={imageUrls}
          onChange={setImageUrls}
          onUploadingChange={setIsUploadingImages}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Serial number</Label>
            <Input value={asset.serialNumber} readOnly disabled />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <SearchableSelect
              options={(categories ?? []).map((c) => ({ label: c.name, value: c.id }))}
              value={categoryId}
              onValueChange={(v) => v && setCategoryId(v)}
              allowClear={false}
            />
          </div>
          <div className="space-y-2">
            <Label>Department</Label>
            <SearchableSelect
              options={(departments ?? []).map((d) => ({ label: d.name, value: d.id }))}
              value={departmentId}
              onValueChange={(value) => {
                if (!value) return
                setDepartmentId(value)
                setCustodianId((current) => {
                  const stillValid = users?.some(
                    (user) => user.departmentId === value && user.id === current
                  )
                  return stillValid ? current : ""
                })
              }}
              allowClear={false}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Custodian</Label>
            <SearchableSelect
              options={toUserSelectOptions(departmentUsers)}
              value={custodianId || undefined}
              onValueChange={(v) => setCustodianId(v ?? "")}
              allowClear={false}
              disabled={!departmentId}
              placeholder={departmentId ? "Select custodian…" : "Select department first"}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Location</Label>
            <Input value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
      </div>
    </FormModal>
  )
}
