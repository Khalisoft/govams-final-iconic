"use client"

import { useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { DEFAULT_QUERY_OPTIONS } from "@/lib/constants/query-cache"
import { lookupKeys } from "@/lib/constants/query-keys"
import type { CategoryDto, DepartmentDto } from "@/lib/validators/lookups"

export function useDepartments() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: lookupKeys.departments,
    queryFn: async () => {
      const { data } = await apiRequest<DepartmentDto[]>(
        "get",
        endpoints.departments.list
      )
      return data
    },
    staleTime: 1000 * 60 * 30,
  })
}

export function useCategories() {
  return useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    queryKey: lookupKeys.categories,
    queryFn: async () => {
      const { data } = await apiRequest<CategoryDto[]>(
        "get",
        endpoints.categories.list
      )
      return data
    },
    staleTime: 1000 * 60 * 30,
  })
}
