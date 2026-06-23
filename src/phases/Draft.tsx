import { useState } from 'react'
import { runAgent } from '../agent/useAgent'
import { useSession } from '../state/store'

// Type the message the way you'd actually send it — hedging encouraged, it's the
// raw material. Submitting drills it down (translate) and moves to Substance.
export function Draft() {
  const { session, dispatch } = useSession()
  const [text, setText] = useState(session.rawDraft)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || busy) return
    setBusy(true)
    setError(null)
    try {
      // Use the live textarea value, not the (possibly stale) store copy.
      const result = await runAgent(
        'translate',
        { scenario: session.scenario, rawDraft: text, transcript: [] },
        dispatch,
      )
      if (result) {
        dispatch({ type: 'submitDraft', raw: text })
        dispatch({ type: 'setSubstance', result })
      }
      // result === null means a redirect already moved us; nothing more to do.
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="phase phase--draft">
      <p className="phase-eyebrow">to {session.scenario.who || 'them'}</p>
      <h2 className="phase-title">Write it the way you'd send it.</h2>
      <p className="phase-sub">Messy is good. Hedge all you want — that's the draft we'll sharpen.</p>

      <form onSubmit={submit} className="draft-form">
        <label className="visually-hidden" htmlFor="draft-input">Your raw message</label>
        <textarea
          id="draft-input"
          autoFocus
          rows={7}
          value={text}
          placeholder="hey so this is probably nothing but…"
          onChange={(e) => setText(e.target.value)}
        />
        {error && <p className="form-error" role="alert">Couldn't reach the agent: {error}</p>}
        <div className="draft-actions">
          <button type="submit" className="btn btn--ink" disabled={!text.trim() || busy}>
            {busy ? 'Drilling down…' : 'Find what I mean'}
          </button>
        </div>
      </form>
    </div>
  )
}
