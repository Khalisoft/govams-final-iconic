"use client"

import * as React from "react"
import { QuestionIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

type LoginHelpModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LoginHelpModal({ open, onOpenChange }: LoginHelpModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden p-0">
        <div className="border-b bg-primary/5 px-6 py-5">
          <DialogHeader className="gap-2">
            <div className="flex items-center gap-2 text-primary">
              <QuestionIcon className="size-5" weight="fill" />
              <span className="text-xs font-semibold tracking-[0.2em] uppercase">
                Help
              </span>
            </div>
            <DialogTitle className="text-xl">Sign in</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              Use the email and password provided by your KATDICT administrator.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-4 px-6 py-6 text-sm leading-relaxed text-muted-foreground">
          <p>
            Accounts are managed in GovAMS Settings by an administrator. If you
            do not have credentials yet, contact your IT or asset management
            lead to request access.
          </p>
          <p>
            After your first login, administrators can assign your role and
            department from Settings → Users.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function LoginHelpTrigger({
  onClick,
  className,
}: {
  onClick: () => void
  className?: string
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      onClick={onClick}
      aria-label="Sign-in help"
      className={cn("rounded-full", className)}
    >
      <QuestionIcon className="size-4" weight="bold" />
    </Button>
  )
}
