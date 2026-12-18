"use client"

import { useEffect } from "react"
import Link from "next/link"
import {
  ArrowsOutIcon,
  SparkleIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

import { CommandCenterChat } from "./command-center-chat"
import { useCommandCenter } from "./command-center-provider"

export function CommandCenterDrawer() {
  const { open, closeDrawer, maximize, prefillQuery, setPrefillQuery } =
    useCommandCenter()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) closeDrawer()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, closeDrawer])

  return (
    <Sheet open={open} onOpenChange={(next) => !next && closeDrawer()}>
      <SheetContent
        side="right"
        className={cn(
          "flex w-full flex-col gap-0 p-0 sm:max-w-[460px]",
          "data-[state=open]:animate-in"
        )}
      >
        <SheetHeader className="shrink-0 border-b px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <SheetTitle className="flex items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1 rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-primary uppercase">
                <SparkleIcon className="size-2.5" weight="fill" />
                AI
              </span>
              Pulse
            </SheetTitle>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={maximize}
                aria-label="Expand to full view"
              >
                <ArrowsOutIcon className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={closeDrawer}
                aria-label="Close"
              >
                <XIcon className="size-4" />
              </Button>
            </div>
          </div>
        </SheetHeader>

        <CommandCenterChat
          compact
          initialQuery={prefillQuery || undefined}
          onQueryConsumed={() => setPrefillQuery("")}
          className="min-h-0 flex-1"
        />

        <div className="shrink-0 border-t px-5 py-2 text-center">
          <Link
            href="/dashboard/command-center"
            onClick={closeDrawer}
            className="text-[11px] font-semibold text-primary hover:underline"
          >
            Open full Pulse view →
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  )
}
