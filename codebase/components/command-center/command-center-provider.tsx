"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"

type AssetContext = {
  id: string
  name: string
  assetTag: string
}

type CommandCenterContextValue = {
  open: boolean
  prefillQuery: string
  assetContext: AssetContext | null
  openDrawer: (options?: { query?: string; asset?: AssetContext }) => void
  closeDrawer: () => void
  maximize: () => void
  setPrefillQuery: (query: string) => void
}

const CommandCenterContext = createContext<CommandCenterContextValue | null>(
  null
)

export function CommandCenterProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [prefillQuery, setPrefillQuery] = useState("")
  const [assetContext, setAssetContext] = useState<AssetContext | null>(null)

  const openDrawer = useCallback(
    (options?: { query?: string; asset?: AssetContext }) => {
      if (options?.query) setPrefillQuery(options.query)
      if (options?.asset) setAssetContext(options.asset)
      setOpen(true)
    },
    []
  )

  const closeDrawer = useCallback(() => {
    setOpen(false)
  }, [])

  const maximize = useCallback(() => {
    const q = prefillQuery.trim()
    setOpen(false)
    if (q) {
      router.push(
        `/dashboard/command-center?q=${encodeURIComponent(q)}`
      )
    } else {
      router.push("/dashboard/command-center")
    }
  }, [prefillQuery, router])

  const value = useMemo(
    () => ({
      open,
      prefillQuery,
      assetContext,
      openDrawer,
      closeDrawer,
      maximize,
      setPrefillQuery,
    }),
    [
      open,
      prefillQuery,
      assetContext,
      openDrawer,
      closeDrawer,
      maximize,
    ]
  )

  return (
    <CommandCenterContext.Provider value={value}>
      {children}
    </CommandCenterContext.Provider>
  )
}

export function useCommandCenter() {
  const ctx = useContext(CommandCenterContext)
  if (!ctx) {
    throw new Error("useCommandCenter must be used within CommandCenterProvider")
  }
  return ctx
}
