import { NextResponse, type NextRequest } from "next/server"

import { getSessionFromToken } from "@/lib/auth/session-token"
import { SESSION_COOKIE_NAME } from "@/lib/auth/session"

const PUBLIC_PAGE_PATHS = new Set(["/"])
const PUBLIC_API_PATHS = new Set([
  "/api/health",
  "/api/auth/session",
  "/api/auth/login",
])

function isPublicPage(pathname: string) {
  return PUBLIC_PAGE_PATHS.has(pathname)
}

function isPublicApi(pathname: string) {
  return PUBLIC_API_PATHS.has(pathname)
}

function isApiRoute(pathname: string) {
  return pathname.startsWith("/api/")
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = await getSessionFromToken(token)

  if (isPublicPage(pathname) || isPublicApi(pathname)) {
    return NextResponse.next()
  }

  if (!session) {
    if (isApiRoute(pathname)) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "UNAUTHORIZED", message: "Sign in required" },
        },
        { status: 401 }
      )
    }

    const loginUrl = new URL("/", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
