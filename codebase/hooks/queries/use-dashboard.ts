"use client"

import { useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import { dashboardKeys } from "@/lib/constants/query-keys"
import type { DashboardStatsDto } from "@/lib/validators/dashboard"

export function useDashboardStats() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: dashboardKeys.stats,
    queryFn: async () => {
      const { data } = await apiRequest<DashboardStatsDto>(
        "get",
        endpoints.dashboard.stats
      )
      return data
    },
  })
}

export function useNavCounts() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: dashboardKeys.navCounts,
    queryFn: async () => {
      const { data } = await apiRequest<{
        assets: number
        transfers: number
        maintenance: number
        disposal: number
      }>("get", endpoints.dashboard.navCounts)
      return data
    },
  })
}
