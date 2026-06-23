// One place every screen talks to the agent. It calls the proxy and — crucially —
// routes any safety redirect to the redirect phase, so every phase gets the
// guardrail for free.
//
// `runAgent` is the standalone runner (used by Arena, which fires spar + coach in
// parallel against an explicitly-composed session). `useAgent` wraps it with
// pending/error state for the simple one-call screens (Draft).

import { useCallback, useState, type Dispatch } from 'react'
import { agentSession, useSession } from '../state/store'
import type { Action } from '../state/machine'
import { callAgent } from './client'
import type {
  AgentResult,
  AgentSession,
  CoachResult,
  Mode,
  SparResult,
  TranslateResult,
} from './types'

// Map each mode to the result it returns once redirects are handled separately.
export type ResultFor<M extends Mode> = M extends 'translate'
  ? TranslateResult
  : M extends 'spar'
    ? SparResult
    : CoachResult

// Returns the typed result, or null when a redirect short-circuits it (the
// dispatch flips the app to the redirect phase). Throws on transport/parse error
// so callers can show their own failure state.
export async function runAgent<M extends Mode>(
  mode: M,
  session: AgentSession,
  dispatch: Dispatch<Action>,
): Promise<ResultFor<M> | null> {
  const result: AgentResult = await callAgent(mode, session)
  if (result.mode === 'redirect') {
    dispatch({ type: 'redirect', message: result.message })
    return null
  }
  return result as ResultFor<M>
}

export function useAgent() {
  const { session, dispatch } = useSession()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(
    async <M extends Mode>(mode: M): Promise<ResultFor<M> | null> => {
      setPending(true)
      setError(null)
      try {
        return await runAgent(mode, agentSession(session), dispatch)
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
        return null
      } finally {
        setPending(false)
      }
    },
    [session, dispatch],
  )

  return { run, pending, error }
}
