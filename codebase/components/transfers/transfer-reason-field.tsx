"use client"

import { PresetReasonField } from "@/components/forms/preset-reason-field"
import { TRANSFER_REASON_PRESETS } from "@/lib/transfers/reasons"

type TransferReasonFieldProps = {
  presetId: string | null
  onPresetIdChange: (id: string | null) => void
  otherText: string
  onOtherTextChange: (value: string) => void
  otherTextareaId?: string
}

export function TransferReasonField(props: TransferReasonFieldProps) {
  return (
    <PresetReasonField
      label="Reason"
      presets={TRANSFER_REASON_PRESETS}
      otherPlaceholder="Describe the reason for this transfer…"
      hintWhenEmpty="Select a reason to enable submission."
      {...props}
    />
  )
}
