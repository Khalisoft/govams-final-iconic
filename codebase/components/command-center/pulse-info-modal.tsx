"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  PULSE_DESCRIPTION,
  PULSE_FULL_NAME,
  PULSE_MODEL,
  PULSE_NAME,
  PULSE_TAGLINE,
} from "@/lib/pulse/constants"

type PulseInfoModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PulseInfoModal({ open, onOpenChange }: PulseInfoModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 p-0">
        <DialogHeader className="border-b px-5 py-4">
          <DialogTitle className="text-base">{PULSE_FULL_NAME}</DialogTitle>
          <p className="text-sm text-muted-foreground">{PULSE_TAGLINE}</p>
        </DialogHeader>

        <div className="space-y-4 px-5 py-4">
          <p className="text-sm text-muted-foreground">{PULSE_DESCRIPTION}</p>

          <div className="space-y-2 rounded-sm border bg-muted/20 p-3">
            <InfoRow label="Status">
              <Badge
                variant="outline"
                className="gap-1.5 border-primary/20 bg-primary/10 text-primary"
              >
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                </span>
                Monitoring live
              </Badge>
            </InfoRow>
            <InfoRow label="Model">{PULSE_MODEL}</InfoRow>
            <InfoRow label="Last scan">2 min ago</InfoRow>
            <InfoRow label="Scope">
              Asset records, maintenance, transfers, and registry intelligence
            </InfoRow>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function InfoRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  )
}

export { PULSE_NAME, PULSE_TAGLINE }
