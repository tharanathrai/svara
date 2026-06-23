import { PoemText } from '../components/PoemText'
import { useSession } from '../state/store'
import type { ScreenProps } from '../ui'

// The agent's drill-down: the unsaid subtext as the hero line, the NVC skeleton as
// the quiet structure beneath it. The user decides which words to defend in the arena.
export function Substance({ fontsReady, reduceMotion }: ScreenProps) {
  const { session, dispatch } = useSession()
  const s = session.substance
  if (!s) return null

  const nvc: [string, string][] = [
    ['observation', s.nvc.observation],
    ['feeling', s.nvc.feeling],
    ['need', s.nvc.need],
    ['request', s.nvc.request],
  ]

  function start(from: 'clean' | 'mine') {
    const seed = from === 'clean' ? s!.clean_version : session.rawDraft
    dispatch({ type: 'chooseStart', from, seed })
  }

  return (
    <div className="phase phase--substance">
      <p className="phase-eyebrow">underneath the hedging</p>

      <div className="subtext-hero">
        <PoemText
          text={s.subtext}
          maxWidth={560}
          revealKey="subtext"
          reduceMotion={reduceMotion}
          fontsReady={fontsReady}
        />
      </div>

      <dl className="nvc">
        {nvc.map(([label, val]) => (
          <div className="nvc-row" key={label}>
            <dt>{label}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>

      <div className="clean">
        <span className="clean-label">a version you could send</span>
        <p className="clean-version">{s.clean_version}</p>
      </div>

      <div className="substance-actions">
        <button type="button" className="btn btn--ink" onClick={() => start('clean')}>
          Start from this
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => start('mine')}>
          Keep my words
        </button>
      </div>
    </div>
  )
}
