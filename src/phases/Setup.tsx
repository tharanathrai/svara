import { useState } from 'react'
import { PoemText } from '../components/PoemText'
import { PRESETS } from '../data/presets'
import { useSession } from '../state/store'
import type { Scenario } from '../agent/types'
import type { ScreenProps } from '../ui'

// Three calm, one-at-a-time questions, each revealed poem-style. Or skip the
// typing entirely with a preset.
const QUESTIONS = [
  { key: 'who', prompt: 'Who is this with?', placeholder: 'my manager, a close friend…' },
  { key: 'situation', prompt: "What's the situation?", placeholder: 'what keeps happening' },
  { key: 'outcome', prompt: 'What outcome do you want?', placeholder: 'what would feel resolved' },
] as const

export function Setup({ fontsReady, reduceMotion }: ScreenProps) {
  const { dispatch } = useSession()
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<Scenario>({ who: '', situation: '', outcome: '' })

  const q = QUESTIONS[idx]
  const value = answers[q.key]

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim()) return
    if (idx < QUESTIONS.length - 1) {
      setIdx(idx + 1)
    } else {
      dispatch({ type: 'setScenario', scenario: answers })
    }
  }

  function choosePreset(id: string) {
    const p = PRESETS.find((x) => x.id === id)!
    dispatch({ type: 'submitDraft', raw: p.rawDraft }) // prefill the Draft screen
    dispatch({ type: 'setScenario', scenario: p.scenario })
  }

  return (
    <div className="phase phase--setup">
      <p className="step-count">{idx + 1} of {QUESTIONS.length}</p>

      <PoemText
        text={q.prompt}
        maxWidth={520}
        revealKey={`setup:${idx}`}
        reduceMotion={reduceMotion}
        fontsReady={fontsReady}
      />

      <form onSubmit={submit} className="setup-form">
        <label className="visually-hidden" htmlFor="setup-input">{q.prompt}</label>
        <input
          id="setup-input"
          key={q.key}
          autoFocus
          value={value}
          placeholder={q.placeholder}
          onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })}
        />
        <button type="submit" className="btn btn--ink" disabled={!value.trim()}>
          {idx < QUESTIONS.length - 1 ? 'Next' : 'Write the message'}
        </button>
      </form>

      <div className="presets">
        <span className="presets-label">or start from a scenario</span>
        <div className="presets-row">
          {PRESETS.map((p) => (
            <button
              type="button"
              key={p.id}
              className="preset-chip"
              onClick={() => choosePreset(p.id)}
            >
              <strong>{p.label}</strong>
              <span>{p.blurb}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
