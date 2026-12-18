"use client"

import { useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import type { SessionUser } from "@/lib/auth/types"

export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data } = await apiRequest<{ session: SessionUser | null }>(
        "get",
        endpoints.auth.session
      )
      return data.session
    },
    staleTime: 1000 * 60 * 5,
  })
}
