import {
  isPresetComplete,
  presetLabel,
  resolvePresetValue,
  type FormPreset,
} from "@/lib/forms/preset-field"

export const DISPOSAL_REASON_PRESETS: FormPreset[] = [
  {
    id: "end_of_life",
    label: "End of useful life",
    value: "Asset has reached end of useful life and is uneconomical to repair",
  },
  {
    id: "beyond_repair",
    label: "Beyond repair",
    value: "Repeated failures; repair cost exceeds replacement threshold",
  },
  {
    id: "obsolete",
    label: "Obsolete equipment",
    value: "Technology or specification no longer meets agency requirements",
  },
  {
    id: "damaged",
    label: "Damaged / written off",
    value: "Asset damaged beyond economical restoration",
  },
  {
    id: "surplus",
    label: "Surplus to requirements",
    value: "No longer required for agency operations",
  },
  {
    id: "policy",
    label: "Policy compliance",
    value: "Disposal required under agency asset management policy",
  },
]

export function resolveDisposalReason(
  presetId: string | null,
  otherText: string
): string {
  return resolvePresetValue(DISPOSAL_REASON_PRESETS, presetId, otherText)
}

export function isDisposalReasonComplete(
  presetId: string | null,
  otherText: string
): boolean {
  return isPresetComplete(presetId, otherText)
}

export { presetLabel as disposalPresetLabel }
