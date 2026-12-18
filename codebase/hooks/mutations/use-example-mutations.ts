"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { showToast } from "@/components/feedback/show-toast"
import { apiRequest } from "@/lib/api/client"
import { isApiClientError } from "@/lib/api/errors"
import { endpoints } from "@/lib/api/endpoints"
import { exampleKeys } from "@/lib/constants/query-keys"
import type { CreateExampleInput, ExampleDto } from "@/lib/validators/examples"

type FeedbackMode = "toast" | "none"

type MutationOptions = {
  feedback?: FeedbackMode
  onSuccess?: (data: ExampleDto) => void
  onError?: (error: Error) => void
}

function handleMutationError(
  error: unknown,
  feedback: FeedbackMode,
  onError?: (error: Error) => void
) {
  const normalized =
    error instanceof Error
      ? error
      : new Error(isApiClientError(error) ? error.message : "Request failed")

  if (feedback === "toast") {
    showToast.error(normalized.message)
  }

  onError?.(normalized)
}

export function useCreateExample(options: MutationOptions = {}) {
  const { feedback = "toast", onSuccess, onError } = options
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateExampleInput) => {
      const result = await apiRequest<ExampleDto>(
        "post",
        endpoints.examples.list,
        { json: input }
      )
      return result.data
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: exampleKeys.lists() })
      if (feedback === "toast") showToast.success("Example created")
      onSuccess?.(data)
    },
    onError: (error) => handleMutationError(error, feedback, onError),
  })
}
