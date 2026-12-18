export const PRESET_OTHER = "__other__" as const

export type FormPreset = {
  id: string
  label: string
  value: string
}

export function resolvePresetValue(
  presets: readonly FormPreset[],
  presetId: string | null,
  otherText: string
): string {
  if (!presetId) return ""
  if (presetId === PRESET_OTHER) return otherText.trim()
  const preset = presets.find((item) => item.id === presetId)
  return preset?.value ?? ""
}

export function isPresetComplete(
  presetId: string | null,
  otherText: string
): boolean {
  if (!presetId) return false
  if (presetId === PRESET_OTHER) return otherText.trim().length > 0
  return true
}

export function presetLabel(
  presets: readonly FormPreset[],
  presetId: string | null
): string {
  if (!presetId || presetId === PRESET_OTHER) return ""
  return presets.find((item) => item.id === presetId)?.label ?? ""
}
