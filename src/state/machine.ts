// Pure transitions for the 5-phase loop. The reducer is the only place phase
// changes happen, so the flow in docs/ARCHITECTURE.md §3 is legible in one file.
//
//   setup ─(3 answers)─► draft ─(submit)─► substance ─(choose)─► arena ─(done)─► reveal
//   any phase ─(agent returns mode:"redirect")─► redirect

import type { CoachResult, Scenario, TranscriptTurn, TranslateResult } from '../agent/types'
import { initialSession, type Session } from './store'

export type Action =
  | { type: 'setScenario'; scenario: Scenario }
  | { type: 'submitDraft'; raw: string }
  | { type: 'setSubstance'; result: TranslateResult }
  | { type: 'chooseStart'; from: 'clean' | 'mine'; seed: string }
  | { type: 'pushTurn'; turn: TranscriptTurn }
  | { type: 'setCoach'; result: CoachResult }
  | { type: 'finish'; finalVersion: string }
  | { type: 'redirect'; message: string }
  | { type: 'restart' }

export function reduce(s: Session, a: Action): Session {
  switch (a.type) {
    case 'setScenario':
      // Setup → Draft once who/situation/outcome are answered.
      return { ...s, scenario: a.scenario, phase: 'draft' }

    case 'submitDraft':
      // Stay on draft; the screen calls translate, then setSubstance advances us.
      return { ...s, rawDraft: a.raw }

    case 'setSubstance':
      return { ...s, substance: a.result, phase: 'substance' }

    case 'chooseStart':
      // Seed the transcript with the line the user will defend in the arena.
      return {
        ...s,
        startFrom: a.from,
        transcript: [{ role: 'user', text: a.seed }],
        phase: 'arena',
      }

    case 'pushTurn':
      return { ...s, transcript: [...s.transcript, a.turn] }

    case 'setCoach':
      return { ...s, coach: a.result }

    case 'finish':
      return { ...s, finalVersion: a.finalVersion, phase: 'reveal' }

    case 'redirect':
      // Safety override from any phase. The app renders a calm full-screen state.
      return { ...s, redirectMessage: a.message, phase: 'redirect' }

    case 'restart':
      return initialSession
  }
}
