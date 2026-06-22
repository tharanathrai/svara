import { useMemo } from 'react'
import { balancedWidth, getLines } from '../pretext/measure'
import { DISPLAY_FONT, DISPLAY_LINE_HEIGHT } from '../pretext/fonts'

type Props = {
  text: string
  /** widest the block may be (px) */
  maxWidth: number
  /** narrowest the balancer may shrink to (px) */
  minWidth?: number
  /** ms between each WORD's entrance (cozy cascade pacing) */
  stagger?: number
  /** changes to this key restart the reveal */
  revealKey?: string | number
  /** skip the cascade, show at once (driven by prefers-reduced-motion upstream) */
  reduceMotion?: boolean
  fontsReady: boolean
}

// Split a pretext line into words while KEEPING the spaces, so re-rendering the
// line as inline word-spans wraps to exactly the same glyphs pretext measured.
// Each entry is [word, trailingSpace].
function splitWords(text: string): [string, string][] {
  const out: [string, string][] = []
  const re = /(\S+)(\s*)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) out.push([m[1], m[2]])
  return out
}

export function PoemText({
  text,
  maxWidth,
  minWidth = 240,
  stagger = 95,
  revealKey = 0,
  reduceMotion = false,
  fontsReady,
}: Props) {
  // Compute lines ONCE, before paint — this is the whole point of pretext.
  // No DOM measurement, no reflow: we know every break ahead of render.
  const { lines, width, height } = useMemo(() => {
    if (!fontsReady) return { lines: [], width: maxWidth, height: 0 }
    const w = balancedWidth(text, DISPLAY_FONT, minWidth, maxWidth)
    const { lines, height } = getLines(text, DISPLAY_FONT, w, DISPLAY_LINE_HEIGHT)
    return { lines, width: w, height }
    // revealKey intentionally excluded: re-reveal shouldn't recompute layout
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, maxWidth, minWidth, fontsReady])

  if (!fontsReady) return <div className="poem" style={{ width: maxWidth, height: 80 }} />

  // Running word index so the cascade flows continuously across all lines,
  // left→right, top→bottom — the cozy-game ripple.
  let wordIndex = 0

  return (
    // Fixed width + height: the container never reflows while words ripple in.
    // `poem--still` (CSS) shows everything at once for reduced motion. Never set
    // the `animation` shorthand inline next to `animationDelay`, or React's
    // shorthand/longhand update order wipes the per-word delay.
    <div className={`poem${reduceMotion ? ' poem--still' : ''}`} style={{ width, height }}>
      {lines.map((line, li) => (
        // Each pretext line is its own fixed-width, no-wrap row at its known y.
        <span
          key={`${revealKey}:${li}`}
          className="poem-line"
          style={{ top: li * DISPLAY_LINE_HEIGHT, width: line.width }}
        >
          {splitWords(line.text).map(([word, space], wi) => {
            const delay = wordIndex++ * stagger
            return (
              <span
                key={wi}
                className="poem-word"
                style={{ animationDelay: `${delay}ms` }}
              >
                {word}
                {space}
              </span>
            )
          })}
        </span>
      ))}
    </div>
  )
}
