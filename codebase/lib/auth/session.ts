import { cookies } from "next/headers"
import { SignJWT } from "jose"

import { env } from "@/lib/env"
import { AppError } from "@/lib/errors/app-error"

import { getSessionFromToken } from "./session-token"
import type { SessionUser } from "./types"

export { getSessionFromToken } from "./session-token"

export const SESSION_COOKIE_NAME = "app_session"
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7

function getSecretKey() {
  return new TextEncoder().encode(env.AUTH_SECRET)
}

export async function createSession(user: SessionUser) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS

  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(exp)
    .sign(getSecretKey())

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  return getSessionFromToken(token)
}

export async function clearSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession()
  if (!session) {
    throw new AppError("UNAUTHORIZED", "Sign in required", 401)
  }
  return session
}
