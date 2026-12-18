"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { type StructuredChatResponse } from "@/lib/ai/dummy"
import {
  buildPulseContext,
  getPulseQuickPrompts,
  resolvePulseResponse,
} from "@/lib/ai/pulse-scenarios"
import {
  buildPulseDemoMessages,
  PULSE_WELCOME_MESSAGE,
} from "@/lib/ai/pulse-demo"
import { generateId } from "@/lib/id"
import { useAssets } from "@/hooks/queries/use-assets"
import {
  useCreatePulseSession,
  useUpdatePulseSession,
} from "@/hooks/mutations/use-pulse-session-mutations"
import { usePulseSessions } from "@/hooks/queries/use-pulse-sessions"

export type CommandCenterChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  structured?: StructuredChatResponse
}

export type PulseChatSession = {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messages: CommandCenterChatMessage[]
}

export const DEMO_SESSION_ID = "demo-registry"

const WELCOME_MESSAGE = PULSE_WELCOME_MESSAGE
const REPLY_DELAY_MS = 900
const PERSIST_DELAY_MS = 500

export function deriveSessionTitle(messages: CommandCenterChatMessage[]) {
  const firstUser = messages.find((message) => message.role === "user")
  if (!firstUser) return "New chat"

  const text = firstUser.content.trim()
  if (text.length <= 52) return text
  return `${text.slice(0, 52)}…`
}

function createLocalSession(
  messages: CommandCenterChatMessage[] = [WELCOME_MESSAGE],
  title = "New chat"
): PulseChatSession {
  const now = Date.now()
  return {
    id: generateId(),
    title: messages.length > 1 ? deriveSessionTitle(messages) : title,
    createdAt: now,
    updatedAt: now,
    messages,
  }
}

function buildDemoSession(assets: Parameters<typeof buildPulseDemoMessages>[0]) {
  return {
    id: DEMO_SESSION_ID,
    title: "Registry intelligence demo",
    createdAt: Date.now() - 95 * 60 * 1000,
    updatedAt: Date.now() - 2 * 60 * 1000,
    messages: buildPulseDemoMessages(assets),
  } satisfies PulseChatSession
}

function sessionFromDto(dto: {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messages: Array<{
    id: string
    role: "user" | "assistant"
    content: string
    structured?: Record<string, unknown>
  }>
}): PulseChatSession {
  return {
    id: dto.id,
    title: dto.title,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    messages: dto.messages.map((message) => ({
      ...message,
      structured: message.structured as StructuredChatResponse | undefined,
    })),
  }
}

export function useCommandCenterChat(options?: {
  initialQuery?: string
  onQueryConsumed?: () => void
  demoTranscript?: boolean
}) {
  const demoTranscript = options?.demoTranscript ?? true
  const { data: assetsResult } = useAssets({ limit: 100 })
  const assets = assetsResult?.data ?? []

  const {
    data: dbSessions,
    isSuccess: sessionsLoaded,
    isLoading: sessionsLoading,
  } = usePulseSessions()
  const createSessionMutation = useCreatePulseSession()
  const updateSessionMutation = useUpdatePulseSession()

  const pulseContext = useMemo(() => buildPulseContext(assets), [assets])
  const quickPrompts = useMemo(
    () => getPulseQuickPrompts(pulseContext),
    [pulseContext]
  )

  const [input, setInput] = useState("")
  const [sessions, setSessions] = useState<PulseChatSession[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<CommandCenterChatMessage[]>([
    WELCOME_MESSAGE,
  ])
  const [isReplying, setIsReplying] = useState(false)
  const consumedRef = useRef(false)
  const initializedRef = useRef(false)
  const replyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const persistTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const messagesRef = useRef(messages)
  messagesRef.current = messages
  const sessionsRef = useRef(sessions)
  sessionsRef.current = sessions
  const persistedIdsRef = useRef(new Set<string>())

  const activeSession = useMemo(
    () => sessions.find((session) => session.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  )

  const chatTitle = activeSession?.title ?? deriveSessionTitle(messages)

  const persistSession = useCallback(
    (sessionId: string, nextMessages: CommandCenterChatMessage[]) => {
      if (sessionId === DEMO_SESSION_ID) return
      if (!persistedIdsRef.current.has(sessionId)) return

      if (persistTimeoutRef.current) clearTimeout(persistTimeoutRef.current)
      const title = deriveSessionTitle(nextMessages)

      persistTimeoutRef.current = setTimeout(() => {
        updateSessionMutation.mutate({
          id: sessionId,
          title,
          messages: nextMessages,
        })
      }, PERSIST_DELAY_MS)
    },
    [updateSessionMutation]
  )

  const registerSessionInDb = useCallback(
    (session: PulseChatSession) => {
      createSessionMutation.mutate(
        {
          id: session.id,
          title: session.title,
          messages: session.messages,
        },
        {
          onSuccess: () => {
            persistedIdsRef.current.add(session.id)
          },
        }
      )
    },
    [createSessionMutation]
  )

  const upsertSession = useCallback(
    (nextMessages: CommandCenterChatMessage[], sessionId = activeSessionId) => {
      if (!sessionId) return

      const title = deriveSessionTitle(nextMessages)
      const updatedAt = Date.now()

      setSessions((current) => {
        const next = current.map((session) =>
          session.id === sessionId
            ? {
                ...session,
                messages: nextMessages,
                title,
                updatedAt,
              }
            : session
        )
        return next
      })

      persistSession(sessionId, nextMessages)
    },
    [activeSessionId, persistSession]
  )

  const switchSession = useCallback(
    (sessionId: string) => {
      const session = sessionsRef.current.find((item) => item.id === sessionId)
      if (!session) return
      setActiveSessionId(sessionId)
      setMessages(session.messages)
      setInput("")
    },
    []
  )

  const startNewChat = useCallback(() => {
    const session = createLocalSession()
    setSessions((current) => {
      const demo = current.find((item) => item.id === DEMO_SESSION_ID)
      const rest = current.filter((item) => item.id !== DEMO_SESSION_ID)
      return demo ? [demo, session, ...rest] : [session, ...rest]
    })
    setActiveSessionId(session.id)
    setMessages(session.messages)
    setInput("")
    registerSessionInDb(session)
  }, [registerSessionInDb])

  const forkFromDemoSession = useCallback(() => {
    const session = createLocalSession()
    setSessions((current) => {
      const demo = current.find((item) => item.id === DEMO_SESSION_ID)
      const rest = current.filter((item) => item.id !== DEMO_SESSION_ID)
      return demo ? [demo, session, ...rest] : [session, ...rest]
    })
    setActiveSessionId(session.id)
    setMessages(session.messages)
    messagesRef.current = session.messages
    registerSessionInDb(session)
    return session.id
  }, [registerSessionInDb])

  useEffect(() => {
    if (initializedRef.current || assets.length === 0 || !sessionsLoaded) return

    initializedRef.current = true
    const stored = (dbSessions ?? []).map(sessionFromDto)
    stored.forEach((session) => persistedIdsRef.current.add(session.id))

    const demoSession = demoTranscript ? buildDemoSession(assets) : null

    if (options?.initialQuery) {
      const session = createLocalSession()
      const nextSessions = demoSession
        ? [demoSession, session]
        : [session]
      setSessions(nextSessions)
      setActiveSessionId(session.id)
      setMessages(session.messages)
      registerSessionInDb(session)
      return
    }

    if (demoSession) {
      setSessions([demoSession, ...stored])
      setActiveSessionId(demoSession.id)
      setMessages(demoSession.messages)
      if (stored.length === 0 && !demoTranscript) {
        // unreachable when demoSession set
      }
      return
    }

    if (stored.length > 0) {
      setSessions(stored)
      setActiveSessionId(stored[0].id)
      setMessages(stored[0].messages)
      return
    }

    const session = createLocalSession()
    setSessions([session])
    setActiveSessionId(session.id)
    setMessages(session.messages)
    registerSessionInDb(session)
  }, [
    assets,
    dbSessions,
    demoTranscript,
    options?.initialQuery,
    registerSessionInDb,
    sessionsLoaded,
  ])

  useEffect(() => {
    if (!demoTranscript || assets.length === 0 || activeSessionId !== DEMO_SESSION_ID) {
      return
    }

    const demoMessages = buildPulseDemoMessages(assets)
    setMessages(demoMessages)
    setSessions((current) =>
      current.map((session) =>
        session.id === DEMO_SESSION_ID
          ? {
              ...session,
              messages: demoMessages,
              updatedAt: Date.now(),
            }
          : session
      )
    )
  }, [assets, demoTranscript, activeSessionId])

  useEffect(() => {
    return () => {
      if (replyTimeoutRef.current) clearTimeout(replyTimeoutRef.current)
      if (persistTimeoutRef.current) clearTimeout(persistTimeoutRef.current)
    }
  }, [])

  const appendAssistantReply = useCallback(
    (query: string, sessionId: string) => {
      const { structured } = resolvePulseResponse(query, pulseContext)
      const base = messagesRef.current
      const nextMessages: CommandCenterChatMessage[] = [
        ...base,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          content: structured.text,
          structured,
        },
      ]
      setMessages(nextMessages)
      upsertSession(nextMessages, sessionId)
      setIsReplying(false)
    },
    [pulseContext, upsertSession]
  )

  const handleSend = useCallback(
    (customQuery?: string) => {
      const query = (customQuery ?? input).trim()
      if (!query || isReplying) return

      let sessionId = activeSessionId
      if (!sessionId) return

      if (sessionId === DEMO_SESSION_ID) {
        sessionId = forkFromDemoSession()
      }

      const userMessage: CommandCenterChatMessage = {
        id: `${Date.now()}-user`,
        role: "user",
        content: query,
      }
      const withUser = [...messagesRef.current, userMessage]
      messagesRef.current = withUser
      setMessages(withUser)
      upsertSession(withUser, sessionId)
      setInput("")
      setIsReplying(true)

      if (replyTimeoutRef.current) clearTimeout(replyTimeoutRef.current)
      replyTimeoutRef.current = setTimeout(() => {
        appendAssistantReply(query, sessionId)
      }, REPLY_DELAY_MS)
    },
    [
      activeSessionId,
      appendAssistantReply,
      forkFromDemoSession,
      input,
      isReplying,
      upsertSession,
    ]
  )

  useEffect(() => {
    if (
      options?.initialQuery &&
      !consumedRef.current &&
      assets.length > 0 &&
      activeSessionId &&
      activeSessionId !== DEMO_SESSION_ID &&
      !isReplying &&
      initializedRef.current
    ) {
      consumedRef.current = true
      handleSend(options.initialQuery)
      options.onQueryConsumed?.()
    }
  }, [
    options?.initialQuery,
    options?.onQueryConsumed,
    assets.length,
    activeSessionId,
    handleSend,
    isReplying,
  ])

  return {
    input,
    setInput,
    messages,
    sessions,
    activeSessionId,
    activeSession,
    chatTitle,
    handleSend,
    switchSession,
    startNewChat,
    assetsReady: assets.length > 0,
    sessionsReady: sessionsLoaded && !sessionsLoading,
    isReplying,
    quickPrompts,
  }
}

/** @deprecated Use PulseChatSession */
export type QueryHistoryItem = {
  query: string
  answeredAt: number
}
