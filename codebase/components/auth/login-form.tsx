"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  EyeIcon,
  EyeSlashIcon,
  LockKeyIcon,
  UserIcon,
} from "@phosphor-icons/react"
import { useRouter, useSearchParams } from "next/navigation"

import { LoginHelpModal, LoginHelpTrigger } from "@/components/auth/login-help-modal"
import { SystemInfoModal, SystemInfoTrigger } from "@/components/auth/system-info-modal"
import { GovAmsLogo } from "@/components/brand/govams-logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { apiRequest } from "@/lib/api/client"
import { endpoints } from "@/lib/api/endpoints"
import { showToast } from "@/components/feedback/show-toast"

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [infoOpen, setInfoOpen] = React.useState(false)
  const [helpOpen, setHelpOpen] = React.useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!email.trim() || !password) return

    setIsSubmitting(true)
    try {
      await apiRequest("post", endpoints.auth.login, {
        json: { email: email.trim(), password },
      })

      const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard"
      router.push(callbackUrl)
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Invalid email or password"
      showToast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <div className="flex h-full min-h-0 flex-col justify-between px-8 py-6 sm:px-10 lg:px-12">
        <div className="flex flex-1 flex-col justify-center">
          <div className="mx-auto w-full max-w-sm space-y-6">
            <div className="space-y-1.5">
              <div className="mb-4 flex items-center gap-2.5 lg:hidden">
                <GovAmsLogo size={38} className="size-[38px]" priority />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                    GovAMS
                  </p>
                  <p className="text-[11px] text-muted-foreground">KATDICT</p>
                </div>
              </div>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
                  <p className="text-sm text-muted-foreground">
                    Access the AI-Powered Government Asset Management System.
                  </p>
                </div>
                <LoginHelpTrigger onClick={() => setHelpOpen(true)} />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@katdict.gov.ng"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="password">Password</Label>
                  <button
                    type="button"
                    className="text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <LockKeyIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="pr-9 pl-9"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="size-4" />
                    ) : (
                      <EyeIcon className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="h-10 w-full text-sm"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Spinner />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRightIcon className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="border-t pt-4">
              <SystemInfoTrigger onClick={() => setInfoOpen(true)} />
            </div>
          </div>
        </div>

        <p className="shrink-0 pt-4 text-center text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} Katsina State Government · KATDICT
        </p>
      </div>

      <SystemInfoModal open={infoOpen} onOpenChange={setInfoOpen} />
      <LoginHelpModal open={helpOpen} onOpenChange={setHelpOpen} />
    </>
  )
}
