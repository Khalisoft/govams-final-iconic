"use client"

import { useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import { transferKeys } from "@/lib/constants/query-keys"
import type { TransferByAssetDto, TransferWithRelationsDto } from "@/lib/validators/transfers"

export function useTransfers() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: transferKeys.lists(),
    queryFn: async () => {
      const { data } = await apiRequest<TransferWithRelationsDto[]>(
        "get",
        endpoints.transfers.list
      )
      return data
    },
  })
}

export function useTransfersByAsset(assetId: string) {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: transferKeys.byAsset(assetId),
    queryFn: async () => {
      const { data } = await apiRequest<TransferByAssetDto[]>(
        "get",
        endpoints.transfers.byAsset(assetId)
      )
      return data
    },
    enabled: Boolean(assetId),
  })
}
