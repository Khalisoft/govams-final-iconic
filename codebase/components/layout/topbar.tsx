"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { MagnifyingGlassIcon, BellIcon, SparkleIcon } from "@phosphor-icons/react"

import { AccountMenu } from "@/components/layout/account-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { SessionUser } from "@/lib/auth/types"
import { cn } from "@/lib/utils"

export function Topbar({
  session,
  title,
}: {
  session: SessionUser
  title: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const isPulse = pathname.startsWith("/dashboard/command-center")

  return (
    <header className="flex h-14 items-center gap-3 border-b bg-background px-4">
      <div className="text-sm font-medium">{title}</div>
      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden md:block">
          <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="w-72 pl-9"
            placeholder="Search assets, custodians, records…"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                const query = (event.target as HTMLInputElement).value.trim()
                if (query) {
                  router.push(
                    `/dashboard/command-center?q=${encodeURIComponent(query)}`
                  )
                } else {
                  router.push("/dashboard/command-center")
                }
              }
            }}
          />
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative size-9 shrink-0"
          aria-label="Notifications"
        >
          <BellIcon className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-background" />
        </Button>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className={cn(
                  "size-9 shrink-0",
                  isPulse && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                )}
              >
                <Link href="/dashboard/command-center" aria-label="Pulse">
                  <SparkleIcon
                    className="size-4"
                    weight={isPulse ? "fill" : "regular"}
                  />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Pulse</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <AccountMenu session={session} />
      </div>
    </header>
  )
}
