"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { assetKeys, dashboardKeys, transferKeys } from "@/lib/constants/query-keys"
import type { CreateTransferInput } from "@/lib/validators/transfers"
import { showToast } from "@/components/feedback/show-toast"

export function useCreateTransfer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateTransferInput) => {
      const { data } = await apiRequest("post", endpoints.transfers.list, {
        json: input,
      })
      return data as { id: string; assetId: string }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: transferKeys.all })
      queryClient.invalidateQueries({
        queryKey: transferKeys.byAsset(data.assetId),
      })
      queryClient.invalidateQueries({ queryKey: assetKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.navCounts })
      showToast.success("Transfer request created")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useUpdateTransferStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      status,
      assetId,
    }: {
      id: string
      status: "approved" | "rejected" | "completed"
      assetId?: string
    }) => {
      const { data } = await apiRequest("patch", endpoints.transfers.detail(id), {
        json: { status },
      })
      return { data, assetId }
    },
    onSuccess: ({ data, assetId }) => {
      const resolvedAssetId = assetId ?? (data as { assetId?: string }).assetId
      queryClient.invalidateQueries({ queryKey: transferKeys.all })
      if (resolvedAssetId) {
        queryClient.invalidateQueries({
          queryKey: transferKeys.byAsset(resolvedAssetId),
        })
        queryClient.invalidateQueries({
          queryKey: assetKeys.detail(resolvedAssetId),
        })
      }
      queryClient.invalidateQueries({ queryKey: assetKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.navCounts })
      showToast.success("Transfer updated")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useLogout() {
  const router = useRouter()

  return useMutation({
    mutationFn: async () => {
      await apiRequest("post", endpoints.auth.logout)
    },
    onSuccess: () => {
      router.push("/")
      router.refresh()
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}
