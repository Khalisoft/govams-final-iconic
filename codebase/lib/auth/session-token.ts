import { jwtVerify } from "jose"

import { env } from "@/lib/env"
import {
  getDefaultPermissionsForRole,
  getDefaultRoleName,
} from "@/lib/auth/role-permissions"

import type { SessionPayload, SessionUser } from "./types"

function getSecretKey() {
  return new TextEncoder().encode(env.AUTH_SECRET)
}

function toSessionUser(payload: SessionPayload): SessionUser {
  const role = payload.role
  return {
    userId: payload.userId,
    name: payload.name,
    email: payload.email,
    role,
    roleName: payload.roleName ?? getDefaultRoleName(role),
    permissions: payload.permissions ?? getDefaultPermissionsForRole(role),
  }
}

export async function getSessionFromToken(
  token: string | undefined
): Promise<SessionUser | null> {
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    return toSessionUser(payload as SessionPayload)
  } catch {
    return null
  }
}
