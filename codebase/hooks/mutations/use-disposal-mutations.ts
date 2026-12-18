"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { dashboardKeys, disposalKeys } from "@/lib/constants/query-keys"
import type { CreateDisposalInput } from "@/lib/validators/disposal"
import { showToast } from "@/components/feedback/show-toast"

export function useCreateDisposal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateDisposalInput) => {
      const { data } = await apiRequest("post", endpoints.disposal.list, {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: disposalKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.navCounts })
      showToast.success("Disposal request submitted")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useUpdateDisposal(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (
      action: "approve_dept_head" | "approve_admin" | "reject"
    ) => {
      const { data } = await apiRequest("patch", endpoints.disposal.detail(id), {
        json: { action },
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: disposalKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.navCounts })
      showToast.success("Disposal request updated")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}
