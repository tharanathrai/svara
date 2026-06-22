// Browser-side agent client. Calls the local proxy (key never reaches here),
// parses defensively, retries once on bad JSON. See docs/ARCHITECTURE.md §5.

import { buildUserMessage } from './prompts'
import type { AgentResult, AgentSession, Mode } from './types'

const ENDPOINT = '/api/agent'

// Strip stray ``` fences / leading prose, then JSON.parse in try/catch.
export function parseStrict(raw: string): AgentResult {
  let s = raw.trim()
  // pull out a fenced block if the model wrapped it despite instructions
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence) s = fence[1].trim()
  // otherwise clip to the outermost JSON object
  if (!s.startsWith('{')) {
    const first = s.indexOf('{')
    const last = s.lastIndexOf('}')
    if (first !== -1 && last > first) s = s.slice(first, last + 1)
  }
  const parsed = JSON.parse(s) as AgentResult
  if (!parsed || typeof parsed !== 'object' || !('mode' in parsed)) {
    throw new Error('parsed object missing "mode"')
  }
  return parsed
}

async function once(
  mode: Mode,
  session: AgentSession,
  nudge: boolean,
): Promise<string> {
  const user = buildUserMessage(mode, session)
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode,
      user: nudge
        ? `${user}\n\nIMPORTANT: return valid JSON only. No prose, no fences.`
        : user,
    }),
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`proxy ${res.status}: ${detail.slice(0, 200)}`)
  }
  const data = (await res.json()) as { text: string }
  return data.text
}

export async function callAgent(
  mode: Mode,
  session: AgentSession,
): Promise<AgentResult> {
  let text = await once(mode, session, false)
  try {
    return parseStrict(text)
  } catch {
    // one retry with an explicit JSON-only nudge
    text = await once(mode, session, true)
    return parseStrict(text)
  }
}
