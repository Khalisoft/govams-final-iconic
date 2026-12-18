"use client"

import * as React from "react"

import { SystemInfoModal, SystemInfoTrigger } from "@/components/auth/system-info-modal"
import { GovAmsLogo } from "@/components/brand/govams-logo"

export function LoginHero() {
  const [infoOpen, setInfoOpen] = React.useState(false)

  return (
    <>
      <div className="relative flex h-full flex-col overflow-hidden bg-[linear-gradient(160deg,var(--govams-hero-from)_0%,var(--govams-hero-mid)_55%,var(--govams-hero-to)_100%)] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgb(255_255_255/0.07),transparent_70%)]" />

        <div className="relative z-10 flex h-full flex-col px-10 py-8 xl:px-14">
          <header className="shrink-0">
            <p className="text-[11px] font-medium tracking-[0.22em] text-white/55 uppercase">
              Katsina State Government
            </p>
            <p className="mt-1 text-sm font-medium text-white/80">KATDICT</p>
          </header>

          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="relative mb-6">
              <div className="absolute inset-0 scale-105 rounded-full bg-white/8 blur-xl" />
              <div className="relative rounded-full bg-white p-2.5 shadow-[0_20px_50px_rgb(0_0_0/0.25)] ring-1 ring-white/30">
                <GovAmsLogo
                  size={166}
                  className="size-32 object-contain sm:size-[154px] lg:size-[166px]"
                  priority
                />
              </div>
            </div>

            <div className="max-w-md space-y-3">
              <h1 className="text-3xl font-semibold tracking-tight text-white xl:text-[2rem]">
                GovAMS
              </h1>
              <p className="text-sm leading-relaxed text-white/70 xl:text-[15px]">
                AI-Powered Government Asset Management System for registering,
                tracking, and auditing state assets.
              </p>
            </div>
          </div>

          <footer className="flex shrink-0 items-end justify-between gap-4">
            <p className="text-xs text-white/45">
              Home of Heritage &amp; Hospitality
            </p>
            <SystemInfoTrigger
              onClick={() => setInfoOpen(true)}
              className="text-white/70 hover:text-white"
            />
          </footer>
        </div>
      </div>

      <SystemInfoModal open={infoOpen} onOpenChange={setInfoOpen} />
    </>
  )
}
