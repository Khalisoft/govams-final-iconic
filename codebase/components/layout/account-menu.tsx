"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { GearIcon, SignOutIcon } from "@phosphor-icons/react"

import { ConfirmDialog } from "@/components/modals/form-modal"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getRoleLabel } from "@/lib/auth/permissions"
import type { SessionUser } from "@/lib/auth/types"
import { getInitials } from "@/lib/format"
import { useLogout } from "@/hooks/mutations/use-transfer-mutations"
import { cn } from "@/lib/utils"

type AccountMenuProps = {
  session: SessionUser
  trigger?: ReactNode
  align?: "start" | "center" | "end"
  className?: string
}

export function AccountMenu({
  session,
  trigger,
  align = "end",
  className,
}: AccountMenuProps) {
  const logout = useLogout()
  const [signOutOpen, setSignOutOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger ?? (
            <Button
              variant="ghost"
              size="icon-sm"
              className={cn("rounded-sm", className)}
            >
              <Avatar className="size-8 rounded-sm">
                <AvatarFallback className="rounded-sm text-xs">
                  {getInitials(session.name)}
                </AvatarFallback>
              </Avatar>
            </Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="w-56">
          <DropdownMenuLabel>
            <div className="space-y-1">
              <p>{session.name}</p>
              <p className="text-xs font-normal text-muted-foreground">
                {getRoleLabel(session.role, session.roleName)}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/dashboard/settings">
              <GearIcon className="size-4" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={(event) => {
              event.preventDefault()
              setSignOutOpen(true)
            }}
          >
            <SignOutIcon className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        title="Sign out"
        description="Are you sure you want to sign out of GovAMS?"
        confirmLabel="Sign out"
        destructive
        isLoading={logout.isPending}
        onConfirm={() => {
          logout.mutate(undefined, {
            onSettled: () => setSignOutOpen(false),
          })
        }}
      />
    </>
  )
}
