import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { ShareCard, type Ratio } from '../components/ShareCard'
import { useSession } from '../state/store'
import type { ScreenProps } from '../ui'

// The money shot: the hedged original struck down to the clear line, set as a
// shareable card. Export at 9:16 (Reels) or 1:1 (LinkedIn).
export function Reveal({ fontsReady, reduceMotion }: ScreenProps) {
  const { session, dispatch } = useSession()
  const [ratio, setRatio] = useState<Ratio>('vertical')
  const [revealKey, setRevealKey] = useState(0)
  const [exporting, setExporting] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  async function exportPng() {
    if (!cardRef.current) return
    setExporting(true)
    try {
      const url = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true })
      const a = document.createElement('a')
      a.href = url
      a.download = `svara-${ratio}.png`
      a.click()
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="phase phase--reveal">
      <p className="phase-eyebrow">the gap, closed</p>

      <div className="reveal-stage">
        <ShareCard
          ref={cardRef}
          rawDraft={session.rawDraft}
          finalVersion={session.finalVersion ?? ''}
          whatGotCut={session.substance?.what_got_cut ?? []}
          ratio={ratio}
          fontsReady={fontsReady}
          revealKey={`${ratio}:${revealKey}`}
          reduceMotion={reduceMotion}
        />
      </div>

      <div className="reveal-controls">
        <div className="ratio-toggle" role="group" aria-label="card shape">
          <button
            type="button"
            className={`btn btn--ghost${ratio === 'vertical' ? ' is-active' : ''}`}
            onClick={() => setRatio('vertical')}
          >
            9:16
          </button>
          <button
            type="button"
            className={`btn btn--ghost${ratio === 'square' ? ' is-active' : ''}`}
            onClick={() => setRatio('square')}
          >
            1:1
          </button>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setRevealKey((k) => k + 1)}>
          Replay
        </button>
        <button type="button" className="btn btn--ink" onClick={exportPng} disabled={exporting}>
          {exporting ? 'Saving…' : 'Save image'}
        </button>
        <button type="button" className="btn btn--ghost reveal-restart" onClick={() => dispatch({ type: 'restart' })}>
          Start over
        </button>
      </div>
    </div>
  )
}
