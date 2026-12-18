"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"

import { CommandCenterDrawer } from "@/components/command-center/command-center-drawer"
import { CommandCenterProvider } from "@/components/command-center/command-center-provider"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import type { SessionUser } from "@/lib/auth/types"
import { isAssetDetailPath, NAV_ITEMS } from "@/lib/navigation"
import { cn } from "@/lib/utils"

import { SidebarNav } from "./sidebar-nav"
import { Topbar } from "./topbar"

function getPageTitle(pathname: string) {
  if (pathname.startsWith("/dashboard/settings")) {
    return "Settings"
  }

  if (pathname.startsWith("/dashboard/command-center")) {
    return "AMS Pulse"
  }

  if (isAssetDetailPath(pathname)) {
    return "Asset detail"
  }

  const match = NAV_ITEMS.find(
    (item) =>
      pathname === item.href ||
      (item.href !== "/dashboard" && pathname.startsWith(item.href))
  )
  return match?.title ?? "Overview"
}

export function DashboardShell({
  session,
  children,
}: {
  session: SessionUser
  children: ReactNode
}) {
  return (
    <CommandCenterProvider>
      <DashboardShellContent session={session}>{children}</DashboardShellContent>
      <CommandCenterDrawer />
    </CommandCenterProvider>
  )
}

function DashboardShellContent({
  session,
  children,
}: {
  session: SessionUser
  children: ReactNode
}) {
  const pathname = usePathname()
  const title = getPageTitle(pathname)
  const isOverviewPage = pathname === "/dashboard"
  const isCommandCenter = pathname.startsWith("/dashboard/command-center")
  const isAssetDetailPage = isAssetDetailPath(pathname)
  const isFixedViewport =
    isOverviewPage || isCommandCenter || isAssetDetailPage

  return (
    <SidebarProvider>
      <SidebarNav session={session} />
      <SidebarInset
        className={cn(
          "min-h-0",
          isFixedViewport && "max-h-svh overflow-hidden"
        )}
      >
        {isOverviewPage ? (
          <div className="shrink-0">
            <Topbar session={session} title={title} />
          </div>
        ) : null}
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            isAssetDetailPage && "overflow-hidden p-6",
            isFixedViewport && !isAssetDetailPage && "overflow-hidden",
            !isFixedViewport && "gap-6 p-6"
          )}
        >
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
