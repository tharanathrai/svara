import { forwardRef, type ReactNode } from 'react'
import { PoemText } from './PoemText'

export type Ratio = 'vertical' | 'square'

type Props = {
  rawDraft: string
  finalVersion: string
  whatGotCut: string[]
  ratio: Ratio
  fontsReady: boolean
  /** drives the after-text reveal; bump to replay */
  revealKey: string | number
  reduceMotion: boolean
}

// Wrap each cut phrase found in the raw draft in a redline strikethrough. Best
// effort: the agent's phrases may not match verbatim, so unmatched ones are simply
// skipped (the strike is a flourish, never load-bearing).
function strikeCuts(text: string, cuts: string[]): ReactNode[] {
  const ranges: { start: number; end: number }[] = []
  const lower = text.toLowerCase()
  for (const cut of cuts) {
    const needle = cut.trim().toLowerCase()
    if (!needle) continue
    const at = lower.indexOf(needle)
    if (at !== -1) ranges.push({ start: at, end: at + needle.length })
  }
  ranges.sort((a, b) => a.start - b.start)

  // Merge overlaps so we never double-wrap.
  const merged: typeof ranges = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end)
    else merged.push({ ...r })
  }

  const out: ReactNode[] = []
  let cursor = 0
  merged.forEach((r, i) => {
    if (r.start > cursor) out.push(text.slice(cursor, r.start))
    out.push(
      <s className="cut" key={i}>
        {text.slice(r.start, r.end)}
      </s>,
    )
    cursor = r.end
  })
  if (cursor < text.length) out.push(text.slice(cursor))
  return out
}

// The screenshot moment: hedged original struck down to the clear line.
export const ShareCard = forwardRef<HTMLDivElement, Props>(function ShareCard(
  { rawDraft, finalVersion, whatGotCut, ratio, fontsReady, revealKey, reduceMotion },
  ref,
) {
  // The display cascade reads best a touch narrower than the card.
  const afterWidth = ratio === 'vertical' ? 320 : 360

  return (
    <div ref={ref} className={`share-card share-card--${ratio}`}>
      <span className="share-brand">svara</span>

      <div className="share-block">
        <span className="share-label">what I almost sent</span>
        <p className="share-before">{strikeCuts(rawDraft, whatGotCut)}</p>
      </div>

      <hr className="share-rule" />

      <div className="share-block">
        <span className="share-label">what I meant</span>
        <PoemText
          text={finalVersion}
          maxWidth={afterWidth}
          minWidth={220}
          revealKey={revealKey}
          reduceMotion={reduceMotion}
          fontsReady={fontsReady}
        />
      </div>
    </div>
  )
})
