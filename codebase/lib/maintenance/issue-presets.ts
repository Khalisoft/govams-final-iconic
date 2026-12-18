import {
  isPresetComplete,
  PRESET_OTHER,
  presetLabel,
  resolvePresetValue,
  type FormPreset,
} from "@/lib/forms/preset-field"

/** Preset label becomes the request title; value becomes the description. */
export const MAINTENANCE_ISSUE_PRESETS: FormPreset[] = [
  {
    id: "hardware_fault",
    label: "Hardware fault",
    value: "Device not powering on or hardware component failure reported",
  },
  {
    id: "scheduled_service",
    label: "Scheduled service",
    value: "Routine preventive maintenance or manufacturer service interval",
  },
  {
    id: "software",
    label: "Software issue",
    value: "Application errors, OS instability, or configuration problem",
  },
  {
    id: "physical_damage",
    label: "Physical damage",
    value: "Visible damage affecting safe or normal operation",
  },
  {
    id: "performance",
    label: "Performance degradation",
    value: "Slow operation, overheating, or intermittent failures",
  },
  {
    id: "safety",
    label: "Safety concern",
    value: "Risk to staff or facility; requires urgent assessment",
  },
]

export function resolveMaintenanceDescription(
  presetId: string | null,
  otherText: string
): string {
  return resolvePresetValue(MAINTENANCE_ISSUE_PRESETS, presetId, otherText)
}

export function maintenanceIssueTitle(
  presetId: string | null,
  otherTitle: string
): string {
  if (!presetId) return ""
  if (presetId === PRESET_OTHER) return otherTitle.trim()
  return presetLabel(MAINTENANCE_ISSUE_PRESETS, presetId)
}

export function isMaintenanceIssueComplete(
  presetId: string | null,
  otherText: string,
  otherTitle: string
): boolean {
  if (!presetId) return false
  if (presetId === PRESET_OTHER) {
    return otherTitle.trim().length > 0 && otherText.trim().length > 0
  }
  return isPresetComplete(presetId, otherText)
}
