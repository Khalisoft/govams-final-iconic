"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { assetKeys, dashboardKeys } from "@/lib/constants/query-keys"
import type { CreateAssetInput, UpdateAssetInput } from "@/lib/validators/assets"
import { showToast } from "@/components/feedback/show-toast"

export function useCreateAsset() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateAssetInput) => {
      const { data } = await apiRequest("post", endpoints.assets.list, {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assetKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.stats })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.navCounts })
      showToast.success("Asset registered successfully")
    },
    onError: (error: Error) => {
      showToast.error(error.message)
    },
  })
}

export function useUpdateAsset(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateAssetInput) => {
      const { data } = await apiRequest("patch", endpoints.assets.detail(id), {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assetKeys.all })
      queryClient.invalidateQueries({ queryKey: assetKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.stats })
      showToast.success("Asset updated")
    },
    onError: (error: Error) => {
      showToast.error(error.message)
    },
  })
}
