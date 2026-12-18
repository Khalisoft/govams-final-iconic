import { Suspense } from "react"

import { SettingsPageClient } from "@/components/settings/settings-page-client"
import { Spinner } from "@/components/ui/spinner"

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Spinner className="size-6" />
        </div>
      }
    >
      <SettingsPageClient />
    </Suspense>
  )
}
