"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PresetReasonField } from "@/components/forms/preset-reason-field"
import { PRESET_OTHER } from "@/lib/forms/preset-field"
import { MAINTENANCE_ISSUE_PRESETS } from "@/lib/maintenance/issue-presets"

type MaintenanceIssueFieldProps = {
  presetId: string | null
  onPresetIdChange: (id: string | null) => void
  otherTitle: string
  onOtherTitleChange: (value: string) => void
  otherDescription: string
  onOtherDescriptionChange: (value: string) => void
  otherTitleId?: string
  otherDescriptionId?: string
}

export function MaintenanceIssueField({
  presetId,
  onPresetIdChange,
  otherTitle,
  onOtherTitleChange,
  otherDescription,
  onOtherDescriptionChange,
  otherTitleId = "maintenance-issue-title-other",
  otherDescriptionId = "maintenance-issue-desc-other",
}: MaintenanceIssueFieldProps) {
  return (
    <div className="space-y-4">
      <PresetReasonField
        label="Issue type"
        presets={MAINTENANCE_ISSUE_PRESETS}
        presetId={presetId}
        onPresetIdChange={onPresetIdChange}
        otherText={otherDescription}
        onOtherTextChange={onOtherDescriptionChange}
        otherTextareaId={otherDescriptionId}
        otherPlaceholder="Describe the issue in detail…"
        hintWhenEmpty="Select an issue type to enable submission."
      />
      {presetId === PRESET_OTHER ? (
        <div className="space-y-2">
          <Label htmlFor={otherTitleId}>Title</Label>
          <Input
            id={otherTitleId}
            value={otherTitle}
            onChange={(event) => onOtherTitleChange(event.target.value)}
            placeholder="Short summary for the request"
          />
        </div>
      ) : null}
    </div>
  )
}
