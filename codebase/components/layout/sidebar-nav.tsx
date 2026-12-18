"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { CaretUpDownIcon } from "@phosphor-icons/react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { getRoleLabel } from "@/lib/auth/permissions"
import { GOVAMS_LOGO_ALT, GOVAMS_LOGO_SRC } from "@/lib/brand"
import type { SessionUser } from "@/lib/auth/types"
import { getInitials } from "@/lib/format"
import { NAV_ITEMS } from "@/lib/navigation"
import { cn } from "@/lib/utils"

import { AccountMenu } from "./account-menu"
import { CommandCenterSidebarLink } from "../command-center/command-center-sidebar-link"

export function SidebarNav({ session }: { session: SessionUser }) {
  const pathname = usePathname()
  const { state, setOpen, isMobile } = useSidebar()

  const handleSidebarClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || state !== "collapsed") return

    const target = event.target as HTMLElement
    if (
      target.closest(
        "a, button, input, select, textarea, [data-sidebar='menu-button'], [data-sidebar='menu-sub-button'], [data-sidebar='trigger']"
      )
    ) {
      return
    }

    setOpen(true)
  }

  return (
    <Sidebar
      collapsible="icon"
      variant="inset"
      onClick={handleSidebarClick}
      className={cn(state === "collapsed" && !isMobile && "cursor-e-resize")}
    >
      <SidebarHeader className="border-b px-4 py-4">
        <div className="flex items-center gap-3">
          <Image
            src={GOVAMS_LOGO_SRC}
            alt={GOVAMS_LOGO_ALT}
            width={36}
            height={36}
            className="size-9 shrink-0 object-contain"
          />
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold">GovAMS</p>
            <p className="truncate text-xs text-muted-foreground">KATDICT</p>
          </div>
          <SidebarTrigger className="ml-auto shrink-0 group-data-[state=collapsed]:hidden" />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="min-h-0 flex-1">
          <SidebarGroupLabel>Operations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href))

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={active}>
                      <Link href={item.href}>
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto shrink-0 border-t border-border/40 p-2">
          <CommandCenterSidebarLink />
        </div>
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        <AccountMenu
          session={session}
          align="start"
          trigger={
            <Button
              variant="ghost"
              className="h-auto w-full justify-start gap-3 px-2 py-2 group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              <Avatar className="size-8 rounded-sm">
                <AvatarFallback className="rounded-sm text-xs">
                  {getInitials(session.name)}
                </AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
                <span className="block truncate text-sm font-medium">
                  {session.name}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {getRoleLabel(session.role, session.roleName)}
                </span>
              </span>
              <CaretUpDownIcon className="size-4 shrink-0 opacity-50 group-data-[collapsible=icon]:hidden" />
            </Button>
          }
        />
      </SidebarFooter>
    </Sidebar>
  )
}
