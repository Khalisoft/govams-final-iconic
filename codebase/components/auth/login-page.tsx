import { LoginForm } from "@/components/auth/login-form"
import { LoginHero } from "@/components/auth/login-hero"

export function LoginPage() {
  return (
    <main className="grid h-svh max-h-svh overflow-hidden lg:grid-cols-[2fr_1fr]">
      <section className="hidden h-full min-h-0 lg:block" aria-label="GovAMS overview">
        <LoginHero />
      </section>
      <section
        className="h-full min-h-0 overflow-hidden border-l border-border bg-background"
        aria-label="Sign in"
      >
        <LoginForm />
      </section>
    </main>
  )
}
