import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { createReading, type BasicReading, type QimenChart } from '@qimen/core'

export type AiStatus = 'idle' | 'loading' | 'success' | 'error'

export type ReadingSession = {
  id: string
  question: string
  castAt: string
  chart: QimenChart
  basicReading: BasicReading
  aiReading?: string
  aiStatus: AiStatus
  completedCastingSteps: number
}

type SessionContextValue = {
  session: ReadingSession | null
  beginReading: (question: string) => void
  completeCastingStep: (step: number) => void
  setAiState: (status: AiStatus, reading?: string) => void
  clearSession: () => void
}

const STORAGE_KEY = 'qimen.current-reading'
const SessionContext = createContext<SessionContextValue | null>(null)

function createReadingId() {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `reading-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

function restoreSession(): ReadingSession | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    const parsed = JSON.parse(stored) as ReadingSession
    return { ...parsed, completedCastingSteps: parsed.completedCastingSteps ?? 0 }
  } catch {
    return null
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<ReadingSession | null>(restoreSession)

  useEffect(() => {
    if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else sessionStorage.removeItem(STORAGE_KEY)
  }, [session])

  const beginReading = (question: string) => {
    const castAt = new Date().toISOString()
    const reading = createReading({ question, castAt })
    setSession({
      id: createReadingId(),
      question,
      castAt,
      ...reading,
      aiStatus: 'idle',
      completedCastingSteps: 0
    })
  }

  const completeCastingStep = (step: number) => {
    setSession(current => current
      ? { ...current, completedCastingSteps: Math.max(current.completedCastingSteps, step + 1) }
      : current)
  }

  const setAiState = (aiStatus: AiStatus, aiReading?: string) => {
    setSession(current => current ? { ...current, aiStatus, aiReading } : current)
  }

  const clearSession = () => setSession(null)

  return (
    <SessionContext.Provider value={{ session, beginReading, completeCastingStep, setAiState, clearSession }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useReadingSession() {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useReadingSession must be used inside SessionProvider')
  return value
}
