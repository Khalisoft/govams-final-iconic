"use client"

import { useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import { disposalKeys } from "@/lib/constants/query-keys"
import type { DisposalWithRelationsDto } from "@/lib/validators/disposal"

export function useDisposalRequests() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: disposalKeys.lists(),
    queryFn: async () => {
      const { data } = await apiRequest<DisposalWithRelationsDto[]>(
        "get",
        endpoints.disposal.list
      )
      return data
    },
  })
}
