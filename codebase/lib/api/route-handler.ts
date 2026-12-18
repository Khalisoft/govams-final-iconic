import { NextResponse } from "next/server"
import { ZodError } from "zod"

import { isAppError } from "@/lib/errors/app-error"

import { apiFailure, apiSuccess } from "./response"
import type { PaginatedMeta } from "./types"

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      apiFailure("VALIDATION_ERROR", error.issues[0]?.message ?? "Invalid input"),
      { status: 400 }
    )
  }

  if (isAppError(error)) {
    return NextResponse.json(
      apiFailure(error.code, error.message, error.details),
      { status: error.statusCode }
    )
  }

  console.error("[api]", error)

  return NextResponse.json(
    apiFailure("INTERNAL_ERROR", "An unexpected error occurred"),
    { status: 500 }
  )
}

export function jsonSuccess<T>(data: T, meta?: PaginatedMeta, status = 200) {
  return NextResponse.json(apiSuccess(data, meta), { status })
}
