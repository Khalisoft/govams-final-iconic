"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { CheckIcon } from "@phosphor-icons/react"

import { FormModal } from "@/components/modals/form-modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { AssetImagesField } from "@/components/assets/asset-images-field"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/format"
import { useCreateAsset } from "@/hooks/mutations/use-asset-mutations"
import { useUsers } from "@/hooks/mutations/use-settings-mutations"
import { useDuplicateCheck } from "@/hooks/queries/use-assets"
import { useCategories, useDepartments } from "@/hooks/queries/use-lookups"
import {
  filterUsersByDepartment,
  toUserSelectOptions,
} from "@/lib/users/select-options"

const STEPS = [
  { id: "identity", label: "Identity" },
  { id: "assignment", label: "Assignment" },
  { id: "financial", label: "Financial" },
  { id: "review", label: "Review" },
] as const

type StepId = (typeof STEPS)[number]["id"]

type RegisterAssetModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RegisterAssetModal({
  open,
  onOpenChange,
}: RegisterAssetModalProps) {
  const router = useRouter()
  const createAsset = useCreateAsset()
  const { data: departments } = useDepartments()
  const { data: categories } = useCategories()
  const { data: users } = useUsers()

  const [step, setStep] = useState<StepId>("identity")
  const [name, setName] = useState("")
  const [categoryId, setCategoryId] = useState<string>()
  const [departmentId, setDepartmentId] = useState<string>()
  const [custodianId, setCustodianId] = useState("")
  const [procurementDate, setProcurementDate] = useState("")
  const [monetaryValue, setMonetaryValue] = useState("")
  const [location, setLocation] = useState("")
  const [notes, setNotes] = useState("")
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [isUploadingImages, setIsUploadingImages] = useState(false)

  const { data: duplicates } = useDuplicateCheck(name)
  const stepIndex = STEPS.findIndex((item) => item.id === step)

  useEffect(() => {
    if (!open) {
      setStep("identity")
      setName("")
      setCategoryId(undefined)
      setDepartmentId(undefined)
      setCustodianId("")
      setProcurementDate("")
      setMonetaryValue("")
      setLocation("")
      setNotes("")
      setImageUrls([])
      setIsUploadingImages(false)
    }
  }, [open])

  const categoryName = categories?.find((c) => c.id === categoryId)?.name
  const departmentName = departments?.find((d) => d.id === departmentId)?.name
  const departmentUsers = useMemo(
    () => filterUsersByDepartment(users, departmentId),
    [users, departmentId]
  )

  function canProceed(current: StepId) {
    if (current === "identity") {
      return Boolean(name && categoryId)
    }
    if (current === "assignment") {
      return Boolean(departmentId && custodianId)
    }
    if (current === "financial") {
      return Boolean(monetaryValue)
    }
    return true
  }

  async function handleSubmit() {
    if (!categoryId || !departmentId) return
    const created = await createAsset.mutateAsync({
      name,
      categoryId,
      departmentId,
      custodianId,
      procurementDate: procurementDate ? new Date(procurementDate) : undefined,
      monetaryValue: Number(monetaryValue),
      location: location || undefined,
      notes: notes || undefined,
      imageUrls: imageUrls.length ? imageUrls : undefined,
    })
    onOpenChange(false)
    router.push(`/dashboard/assets/${(created as { id: string }).id}`)
  }

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title="Register asset"
      description="Complete each step to add a new record to the central register."
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button
            variant="outline"
            onClick={() => {
              if (stepIndex === 0) {
                onOpenChange(false)
              } else {
                setStep(STEPS[stepIndex - 1].id)
              }
            }}
          >
            {stepIndex === 0 ? "Cancel" : "Back"}
          </Button>
          {step === "review" ? (
            <Button
              onClick={handleSubmit}
              disabled={createAsset.isPending || isUploadingImages}
            >
              Register asset
            </Button>
          ) : (
            <Button
              onClick={() => setStep(STEPS[stepIndex + 1].id)}
              disabled={!canProceed(step) || isUploadingImages}
            >
              Continue
            </Button>
          )}
        </div>
      }
    >
      <WizardSteps current={step} />

      {duplicates && duplicates.length > 0 && step === "identity" ? (
        <div className="mb-4 rounded-sm border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
          <p className="font-medium text-amber-800">Similar asset already exists</p>
          <ul className="mt-2 space-y-1 text-xs text-amber-900">
            {duplicates.map((item) => (
              <li key={item.id}>
                {item.name} · {item.serialNumber} · {item.departmentName}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {step === "identity" ? (
        <div className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="asset-name">Asset name</Label>
              <Input id="asset-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Category</Label>
              <SearchableSelect
                options={(categories ?? []).map((c) => ({ label: c.name, value: c.id }))}
                value={categoryId}
                onValueChange={setCategoryId}
                allowClear={false}
              />
            </div>
          </div>
          <AssetImagesField
            value={imageUrls}
            onChange={setImageUrls}
            onUploadingChange={setIsUploadingImages}
          />
        </div>
      ) : null}

      {step === "assignment" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label>Department</Label>
            <SearchableSelect
              options={(departments ?? []).map((d) => ({ label: d.name, value: d.id }))}
              value={departmentId}
              onValueChange={(value) => {
                setDepartmentId(value)
                setCustodianId("")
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
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>
      ) : null}

      {step === "financial" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="procurement-date">Procurement date</Label>
            <Input
              id="procurement-date"
              type="date"
              value={procurementDate}
              onChange={(e) => setProcurementDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="value">Monetary value (₦)</Label>
            <Input
              id="value"
              type="number"
              min="0"
              value={monetaryValue}
              onChange={(e) => setMonetaryValue(e.target.value)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
      ) : null}

      {step === "review" ? (
        <div className="grid gap-3 border bg-muted/10 p-4 text-sm">
          <ReviewRow label="Name" value={name} />
          <ReviewRow label="Serial" value="Assigned on save (KDCT/ASS/YY/NNNN)" mono />
          <ReviewRow label="Category" value={categoryName ?? "—"} />
          <ReviewRow label="Department" value={departmentName ?? "—"} />
          <ReviewRow
            label="Custodian"
            value={
              users?.find((user) => user.id === custodianId)?.name ?? "—"
            }
          />
          <ReviewRow label="Location" value={location || "—"} />
          <ReviewRow
            label="Value"
            value={monetaryValue ? formatCurrency(Number(monetaryValue)) : "—"}
            mono
          />
          <ReviewRow label="Photos" value={imageUrls.length ? `${imageUrls.length} attached` : "None"} />
        </div>
      ) : null}
    </FormModal>
  )
}

function WizardSteps({ current }: { current: StepId }) {
  const currentIndex = STEPS.findIndex((step) => step.id === current)

  return (
    <ol className="mb-6 grid grid-cols-4 gap-2">
      {STEPS.map((step, index) => {
        const done = index < currentIndex
        const active = step.id === current
        return (
          <li
            key={step.id}
            className={cn(
              "border px-2 py-2 text-center text-[11px] font-medium uppercase tracking-wide",
              active && "border-primary bg-primary/5 text-primary",
              done && "border-primary/30 bg-muted/30 text-foreground",
              !active && !done && "text-muted-foreground"
            )}
          >
            <span className="inline-flex items-center gap-1">
              {done ? <CheckIcon className="size-3" /> : null}
              {step.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function ReviewRow({
  label,
  value,
  mono,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-right font-medium", mono && "font-mono")}>{value}</span>
    </div>
  )
}
