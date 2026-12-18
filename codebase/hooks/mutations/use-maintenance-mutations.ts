"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { dashboardKeys, maintenanceKeys } from "@/lib/constants/query-keys"
import type {
  CreateMaintenanceInput,
  UpdateMaintenanceInput,
} from "@/lib/validators/maintenance"
import { showToast } from "@/components/feedback/show-toast"

export function useCreateMaintenance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateMaintenanceInput) => {
      const { data } = await apiRequest("post", endpoints.maintenance.list, {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: maintenanceKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.navCounts })
      showToast.success("Maintenance request raised")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}

export function useUpdateMaintenance(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateMaintenanceInput) => {
      const { data } = await apiRequest("patch", endpoints.maintenance.detail(id), {
        json: input,
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: maintenanceKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.navCounts })
      showToast.success("Maintenance request updated")
    },
    onError: (error: Error) => showToast.error(error.message),
  })
}
