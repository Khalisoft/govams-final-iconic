"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"

import { PulseCommandCenterLayout } from "@/components/command-center/pulse-command-center-layout"
import { useCommandCenterChat } from "@/hooks/use-command-center-chat"
import {
  getDummyAlerts,
  getDummyRecommendations,
} from "@/lib/ai/dummy"
import { useAssets } from "@/hooks/queries/use-assets"

export function CommandCenterPageClient() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") ?? ""
  const [pendingQuery, setPendingQuery] = useState(initialQuery)

  const chat = useCommandCenterChat({
    initialQuery: pendingQuery,
    onQueryConsumed: () => setPendingQuery(""),
  })

  const { data: assetsResult } = useAssets({ limit: 100 })
  const assets = assetsResult?.data ?? []

  const alerts = useMemo(() => getDummyAlerts(assets), [assets])
  const recommendations = useMemo(
    () => getDummyRecommendations(assets),
    [assets]
  )

  return (
    <PulseCommandCenterLayout
      chat={chat}
      assetHref={(id) => `/dashboard/assets/${id}`}
      alerts={alerts}
      recommendations={recommendations}
    />
  )
}
