import {
  ArrowsLeftRightIcon,
  CubeIcon,
  FileTextIcon,
  RecycleIcon,
  SquaresFourIcon,
  WrenchIcon,
} from "@phosphor-icons/react"
import type { IconProps } from "@phosphor-icons/react"

export type NavItem = {
  title: string
  href: string
  icon: React.ComponentType<IconProps>
  countKey: "assets" | "transfers" | "maintenance" | "disposal" | null
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: SquaresFourIcon,
    countKey: null,
  },
  {
    title: "Assets",
    href: "/dashboard/assets",
    icon: CubeIcon,
    countKey: "assets",
  },
  {
    title: "Transfers",
    href: "/dashboard/transfers",
    icon: ArrowsLeftRightIcon,
    countKey: "transfers",
  },
  {
    title: "Maintenance",
    href: "/dashboard/maintenance",
    icon: WrenchIcon,
    countKey: "maintenance",
  },
  {
    title: "Disposal",
    href: "/dashboard/disposal",
    icon: RecycleIcon,
    countKey: "disposal",
  },
  {
    title: "Reports",
    href: "/dashboard/reports",
    icon: FileTextIcon,
    countKey: null,
  },
]

const ASSET_DETAIL_PATH = /^\/dashboard\/assets\/[^/]+$/

export function isAssetDetailPath(pathname: string) {
  return ASSET_DETAIL_PATH.test(pathname)
}
