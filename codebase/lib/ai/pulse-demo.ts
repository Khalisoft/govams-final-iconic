import {
  buildPulseContext,
  buildPulseDemoTranscript,
  PULSE_WELCOME_MESSAGE,
} from "@/lib/ai/pulse-scenarios"
import type { PulseAssetInput } from "@/lib/ai/pulse-scenarios"

export function buildPulseDemoMessages(assets: PulseAssetInput[]) {
  return buildPulseDemoTranscript(buildPulseContext(assets))
}

export { PULSE_WELCOME_MESSAGE }
