"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import { assetKeys } from "@/lib/constants/query-keys"
import type { AssetWithRelationsDto, ListAssetsQuery } from "@/lib/validators/assets"

export function useAssets(params: Partial<ListAssetsQuery> = {}) {
  const query = {
    page: 1,
    limit: 20,
    sort: "createdAt:desc" as const,
    ...params,
  }

  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: assetKeys.lists(query),
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          searchParams.set(key, String(value))
        }
      })
      const { data, meta } = await apiRequest<AssetWithRelationsDto[]>(
        "get",
        `${endpoints.assets.list}?${searchParams.toString()}`
      )
      return { data, meta }
    },
    placeholderData: keepPreviousData,
  })
}

export function useAsset(id: string) {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: assetKeys.detail(id),
    queryFn: async () => {
      const { data } = await apiRequest<AssetWithRelationsDto>(
        "get",
        endpoints.assets.detail(id)
      )
      return data
    },
    enabled: Boolean(id),
  })
}

export function useDuplicateCheck(name?: string, serialNumber?: string) {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: assetKeys.duplicate({ name, serialNumber }),
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      if (name) searchParams.set("name", name)
      if (serialNumber) searchParams.set("serialNumber", serialNumber)
      const { data } = await apiRequest<
        Array<{
          id: string
          assetTag: string
          name: string
          serialNumber: string
          departmentName: string | null
        }>
      >("get", `${endpoints.assets.checkDuplicate}?${searchParams.toString()}`)
      return data
    },
    enabled: Boolean(name || serialNumber),
  })
}
