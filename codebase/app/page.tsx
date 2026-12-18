import { redirect } from "next/navigation"
import { Suspense } from "react"

import { LoginPage } from "@/components/auth/login-page"
import { PageLoading } from "@/components/shared/page-loading"
import { getSession } from "@/lib/auth/session"

export default async function HomePage() {
  const session = await getSession()
  if (session) {
    redirect("/dashboard")
  }

  return (
    <Suspense fallback={<PageLoading />}>
      <LoginPage />
    </Suspense>
  )
}
