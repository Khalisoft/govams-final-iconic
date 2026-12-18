"use client"

import { useQuery } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { pulseKeys } from "@/lib/constants/query-keys"
import type { PulseChatSessionDto } from "@/lib/validators/pulse-sessions"

export function usePulseSessions() {
  return useQuery({
    queryKey: pulseKeys.sessions(),
    queryFn: async () => {
      const { data } = await apiRequest<PulseChatSessionDto[]>(
        "get",
        endpoints.pulse.sessions
      )
      return data
    },
  })
}
