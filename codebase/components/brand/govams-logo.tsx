import Image from "next/image"

import { GOVAMS_LOGO_ALT, GOVAMS_LOGO_SRC } from "@/lib/brand"
import { cn } from "@/lib/utils"

type GovAmsLogoProps = {
  size?: number
  className?: string
  priority?: boolean
}

export function GovAmsLogo({
  size = 36,
  className,
  priority = false,
}: GovAmsLogoProps) {
  return (
    <Image
      src={GOVAMS_LOGO_SRC}
      alt={GOVAMS_LOGO_ALT}
      width={size}
      height={size}
      priority={priority}
      className={cn("shrink-0 object-contain", className)}
    />
  )
}
