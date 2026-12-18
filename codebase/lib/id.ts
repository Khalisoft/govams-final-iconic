import { nanoid } from "nanoid"
import { z } from "zod"

export const ID_LENGTH = 21

const NANOID_PATTERN = /^[A-Za-z0-9_-]+$/

export const idSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(NANOID_PATTERN, "Invalid ID format")

export function generateId(size = ID_LENGTH) {
  return nanoid(size)
}

export function isValidId(value: string) {
  return idSchema.safeParse(value).success
}
