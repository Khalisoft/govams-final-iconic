"use client"

import { PresetReasonField } from "@/components/forms/preset-reason-field"
import { DISPOSAL_REASON_PRESETS } from "@/lib/disposal/reasons"

type DisposalReasonFieldProps = {
  presetId: string | null
  onPresetIdChange: (id: string | null) => void
  otherText: string
  onOtherTextChange: (value: string) => void
  otherTextareaId?: string
}

export function DisposalReasonField(props: DisposalReasonFieldProps) {
  return (
    <PresetReasonField
      label="Reason"
      presets={DISPOSAL_REASON_PRESETS}
      otherPlaceholder="Describe why this asset should be disposed…"
      hintWhenEmpty="Select a reason to enable submission."
      {...props}
    />
  )
}
