"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { SparkleIcon } from "@phosphor-icons/react"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function CommandCenterSidebarLink() {
  const pathname = usePathname()
  const activePulse = pathname.startsWith("/dashboard/command-center")

  return (
    <SidebarMenu className="group-data-[collapsible=icon]:hidden">
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={activePulse} tooltip="Pulse">
          <Link href="/dashboard/command-center">
            <SparkleIcon
              className="size-4"
              weight={activePulse ? "fill" : "regular"}
            />
            <span>Pulse</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
