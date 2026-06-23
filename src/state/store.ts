// Session state + the 5-phase machine, held in a useReducer behind Context.
// The app is the memory (the agent is stateless); this is where that memory lives.
// See docs/ARCHITECTURE.md §3.

import {
  createContext,
  createElement,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import type {
  AgentSession,
  CoachResult,
  Scenario,
  TranscriptTurn,
  TranslateResult,
} from '../agent/types'
import { reduce, type Action } from './machine'

export type Phase =
  | 'setup'
  | 'draft'
  | 'substance'
  | 'arena'
  | 'reveal'
  | 'redirect'

export interface Session {
  phase: Phase
  scenario: Scenario
  rawDraft: string
  substance?: TranslateResult
  startFrom: 'clean' | 'mine'
  transcript: TranscriptTurn[]
  coach?: CoachResult
  finalVersion?: string
  redirectMessage?: string
}

export const emptyScenario: Scenario = { who: '', situation: '', outcome: '' }

export const initialSession: Session = {
  phase: 'setup',
  scenario: emptyScenario,
  rawDraft: '',
  startFrom: 'clean',
  transcript: [],
}

// The subset the (stateless) agent needs every call. Built fresh from the store.
export function agentSession(s: Session): AgentSession {
  return {
    scenario: s.scenario,
    rawDraft: s.rawDraft,
    transcript: s.transcript,
  }
}

const SessionContext = createContext<{
  session: Session
  dispatch: Dispatch<Action>
} | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, dispatch] = useReducer(reduce, initialSession)
  const value = useMemo(() => ({ session, dispatch }), [session])
  return createElement(SessionContext.Provider, { value }, children)
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>')
  return ctx
}

export type { CoachResult, TranslateResult }
