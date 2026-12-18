"use client"

import { useMemo } from "react"

import { Label } from "@/components/ui/label"
import {
  SearchableSelect,
  type SearchableSelectOption,
} from "@/components/ui/searchable-select"
import { Textarea } from "@/components/ui/textarea"
import {
  PRESET_OTHER,
  resolvePresetValue,
  type FormPreset,
} from "@/lib/forms/preset-field"

type PresetReasonFieldProps = {
  label?: string
  presets: readonly FormPreset[]
  presetId: string | null
  onPresetIdChange: (id: string | null) => void
  otherText: string
  onOtherTextChange: (value: string) => void
  otherTextareaId?: string
  otherPlaceholder?: string
  selectPlaceholder?: string
  hintWhenEmpty?: string
}

export function PresetReasonField({
  label = "Reason",
  presets,
  presetId,
  onPresetIdChange,
  otherText,
  onOtherTextChange,
  otherTextareaId = "preset-reason-other",
  otherPlaceholder = "Describe in your own words…",
  selectPlaceholder = "Select a reason…",
  hintWhenEmpty = "Select a reason to enable submission.",
}: PresetReasonFieldProps) {
  const options = useMemo<SearchableSelectOption[]>(
    () => [
      ...presets.map((preset) => ({
        value: preset.id,
        label: preset.label,
        description: preset.value,
      })),
      {
        value: PRESET_OTHER,
        label: "Other",
        description: "Provide a custom reason",
      },
    ],
    [presets]
  )

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <SearchableSelect
        options={options}
        value={presetId ?? undefined}
        onValueChange={(value) => {
          onPresetIdChange(value ?? null)
          if (value !== PRESET_OTHER) onOtherTextChange("")
        }}
        placeholder={selectPlaceholder}
        searchPlaceholder="Search reasons…"
        emptyLabel="No matching reasons"
        allowClear={false}
      />
      {presetId === PRESET_OTHER ? (
        <Textarea
          id={otherTextareaId}
          value={otherText}
          onChange={(event) => onOtherTextChange(event.target.value)}
          placeholder={otherPlaceholder}
          rows={3}
        />
      ) : presetId ? (
        <p className="text-xs text-muted-foreground">
          {resolvePresetValue(presets, presetId, "")}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">{hintWhenEmpty}</p>
      )}
    </div>
  )
}

export { PRESET_OTHER, resolvePresetValue } from "@/lib/forms/preset-field"
export { isPresetComplete } from "@/lib/forms/preset-field"
