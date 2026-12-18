"use client"

import { useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import { maintenanceKeys } from "@/lib/constants/query-keys"
import type { MaintenanceWithRelationsDto } from "@/lib/validators/maintenance"

export function useMaintenanceRequests() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: maintenanceKeys.lists(),
    queryFn: async () => {
      const { data } = await apiRequest<MaintenanceWithRelationsDto[]>(
        "get",
        endpoints.maintenance.list
      )
      return data
    },
  })
}

export function useMaintenanceByAsset(assetId: string) {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: maintenanceKeys.byAsset(assetId),
    queryFn: async () => {
      const { data } = await apiRequest<MaintenanceWithRelationsDto[]>(
        "get",
        endpoints.maintenance.byAsset(assetId)
      )
      return data
    },
    enabled: Boolean(assetId),
  })
}
