"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { pulseKeys } from "@/lib/constants/query-keys"
import type {
  CreatePulseSessionInput,
  PulseChatSessionDto,
  UpdatePulseSessionInput,
} from "@/lib/validators/pulse-sessions"

export function useCreatePulseSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreatePulseSessionInput) => {
      const { data } = await apiRequest<PulseChatSessionDto>(
        "post",
        endpoints.pulse.sessions,
        { json: input }
      )
      return data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(pulseKeys.sessions(), (current) => {
        const list = (current as PulseChatSessionDto[] | undefined) ?? []
        const without = list.filter((item) => item.id !== data.id)
        return [data, ...without]
      })
    },
  })
}

export function useUpdatePulseSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: UpdatePulseSessionInput & { id: string }) => {
      const { data } = await apiRequest<PulseChatSessionDto>(
        "patch",
        endpoints.pulse.session(id),
        { json: input }
      )
      return data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(pulseKeys.sessions(), (current) => {
        const list = (current as PulseChatSessionDto[] | undefined) ?? []
        return list.map((item) => (item.id === data.id ? data : item))
      })
    },
  })
}
