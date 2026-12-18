"use client"

import { useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import { healthKeys } from "@/lib/constants/query-keys"

type HealthResponse = {
  status: string
  timestamp: string
}

export function useHealth() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: healthKeys.status(),
    queryFn: async () => {
      const { data } = await apiRequest<HealthResponse>(
        "get",
        endpoints.health
      )
      return data
    },
    staleTime: 60_000,
  })
}
