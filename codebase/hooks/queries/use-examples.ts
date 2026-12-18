"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import { exampleKeys } from "@/lib/constants/query-keys"
import type { ExampleDto } from "@/lib/validators/examples"

export function useExamples() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: exampleKeys.lists(),
    queryFn: async () => {
      const { data } = await apiRequest<ExampleDto[]>(
        "get",
        endpoints.examples.list
      )
      return data
    },
    placeholderData: keepPreviousData,
  })
}
