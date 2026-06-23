import { useCallback, useEffect, useRef, useState } from 'react'
import { Bubble } from '../components/Bubble'
import { MarginNote } from '../components/MarginNote'
import { ResistanceMeter } from '../components/ResistanceMeter'
import { runAgent } from '../agent/useAgent'
import { useSession } from '../state/store'
import type { TranscriptTurn } from '../agent/types'
import type { ScreenProps } from '../ui'

const BUBBLE_MAX = 420
const SUGGEST_DONE_AFTER = 3 // user turns

// The hero loop. You state your point; the other person pushes back fairly (spar)
// while the coach reads what your latest words imply (coach) — both in parallel.
//
// Calls are fired imperatively (from the seed-once effect and from send), not from a
// session-dependency effect: that keeps StrictMode's double-invoke from stranding the
// "typing" state with no reply.
export function Arena({ fontsReady }: ScreenProps) {
  const { session, dispatch } = useSession()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [resistance, setResistance] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const seeded = useRef(false)

  const { transcript } = session
  const userTurns = transcript.filter((t) => t.role === 'user').length

  // Get the partner's reply + the coach's read for a given conversation state.
  const runExchange = useCallback(
    async (convo: TranscriptTurn[]) => {
      setBusy(true)
      setError(null)
      const sess = {
        scenario: session.scenario,
        rawDraft: session.rawDraft,
        transcript: convo,
      }
      try {
        const [spar, coach] = await Promise.all([
          runAgent('spar', sess, dispatch),
          runAgent('coach', sess, dispatch),
        ])
        if (coach) dispatch({ type: 'setCoach', result: coach })
        if (spar) {
          setResistance(spar.resistance)
          dispatch({ type: 'pushTurn', turn: { role: 'other', text: spar.reply } })
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      } finally {
        setBusy(false)
      }
    },
    [session.scenario, session.rawDraft, dispatch],
  )

  // Respond once to the seed turn carried in from Substance. The ref survives
  // StrictMode's simulated remount, so this fires exactly one exchange.
  useEffect(() => {
    if (seeded.current) return
    const t = session.transcript
    if (t.length > 0 && t[t.length - 1].role === 'user') {
      seeded.current = true
      // Defer out of the effect body so the first setState isn't synchronous.
      queueMicrotask(() => void runExchange(t))
    }
  }, [session.transcript, runExchange])

  function send(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || busy) return
    const turn: TranscriptTurn = { role: 'user', text: input.trim() }
    const convo = [...transcript, turn]
    dispatch({ type: 'pushTurn', turn })
    setInput('')
    void runExchange(convo)
  }

  function finish() {
    const lastUser = [...transcript].reverse().find((t) => t.role === 'user')
    dispatch({ type: 'finish', finalVersion: lastUser?.text ?? session.rawDraft })
  }

  return (
    <div className="phase phase--arena">
      <div className="arena-head">
        <p className="phase-eyebrow">practice — {session.scenario.who}</p>
        {resistance !== null && <ResistanceMeter value={resistance} />}
      </div>

      <div className="arena-layout">
        <div className="transcript">
          {transcript.map((t, i) => (
            <Bubble key={i} text={t.text} from={t.role} maxWidth={BUBBLE_MAX} fontsReady={fontsReady} />
          ))}
          {busy && (
            <div className="bubble bubble--other bubble--typing" aria-live="polite">
              <span /><span /><span />
            </div>
          )}
          {error && <p className="form-error" role="alert">Couldn't reach the agent: {error}</p>}
        </div>

        <div className="arena-margin">
          {session.coach ? (
            <MarginNote coach={session.coach} />
          ) : (
            <p className="margin-empty">The coach reads each reply you send.</p>
          )}
        </div>
      </div>

      <form onSubmit={send} className="arena-form">
        <label className="visually-hidden" htmlFor="arena-input">Your reply</label>
        <textarea
          id="arena-input"
          rows={2}
          value={input}
          placeholder="hold your point — say it again, clearer"
          disabled={busy}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e)
          }}
        />
        <div className="arena-actions">
          <button type="submit" className="btn btn--ink" disabled={!input.trim() || busy}>
            Send reply
          </button>
          <button
            type="button"
            className={`btn btn--ghost${userTurns >= SUGGEST_DONE_AFTER ? ' btn--nudge' : ''}`}
            onClick={finish}
          >
            See the before / after
          </button>
        </div>
      </form>
    </div>
  )
}
