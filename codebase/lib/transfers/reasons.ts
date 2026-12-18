import {
  isPresetComplete,
  resolvePresetValue,
  type FormPreset,
} from "@/lib/forms/preset-field"

export const TRANSFER_REASON_PRESETS: FormPreset[] = [
  {
    id: "reassignment",
    label: "Staff reassignment",
    value: "Staff reassignment to a new role or posting",
  },
  {
    id: "unit_relocation",
    label: "Unit relocation",
    value: "Asset moved with receiving agency unit",
  },
  {
    id: "custodian_change",
    label: "Custodian change",
    value: "Change of custodian within the agency",
  },
  {
    id: "programme",
    label: "Programme allocation",
    value: "Allocated to a project or programme",
  },
  {
    id: "maintenance",
    label: "Maintenance handoff",
    value: "Temporary transfer for maintenance or repair",
  },
  {
    id: "end_assignment",
    label: "End of assignment",
    value: "Previous custodian assignment ended",
  },
]

export function resolveTransferReason(
  presetId: string | null,
  otherText: string
): string {
  return resolvePresetValue(TRANSFER_REASON_PRESETS, presetId, otherText)
}

export function isTransferReasonComplete(
  presetId: string | null,
  otherText: string
): boolean {
  return isPresetComplete(presetId, otherText)
}
