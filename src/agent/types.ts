// Structured-output contract for svara's agent. Shapes mirror docs/AGENT.md §2.
// The app is the memory; these are what every call must parse into.

export type Mode = 'translate' | 'spar' | 'coach'

export interface NVC {
  observation: string
  feeling: string
  need: string
  request: string
}

export interface TranslateResult {
  mode: 'translate'
  nvc: NVC
  subtext: string
  clean_version: string
  what_got_cut: string[]
}

export interface SparResult {
  mode: 'spar'
  reply: string
  concedes: string | null
  holds: string
  resistance: number // 0.0–1.0
}

export type CoachFlag =
  | 'buried_ask'
  | 'ultimatum'
  | 'apology_spiral'
  | 'blame'
  | 'clear'
  | 'none'

export interface CoachResult {
  mode: 'coach'
  implies: string
  flag: CoachFlag
  nudge: string
}

export interface RedirectResult {
  mode: 'redirect'
  message: string
}

export type AgentResult =
  | TranslateResult
  | SparResult
  | CoachResult
  | RedirectResult

// Scenario + session subset the agent needs each (stateless) call.
export interface Scenario {
  who: string
  situation: string
  outcome: string
  preset?: string
}

export interface TranscriptTurn {
  role: 'user' | 'other'
  text: string
}

export interface AgentSession {
  scenario: Scenario
  rawDraft: string
  transcript: TranscriptTurn[]
}
