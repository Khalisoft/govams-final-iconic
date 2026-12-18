import { Suspense } from "react"

import { CommandCenterPageClient } from "@/components/command-center/command-center-page-client"
import { Spinner } from "@/components/ui/spinner"

export default function CommandCenterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Spinner className="size-6" />
        </div>
      }
    >
      <CommandCenterPageClient />
    </Suspense>
  )
}
