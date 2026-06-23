import { useMemo } from 'react'
import { getLines } from '../pretext/measure'
import { BODY_FONT, BODY_LINE_HEIGHT } from '../pretext/fonts'

type Props = {
  text: string
  /** 'other' = the sparring partner; 'user' = the person practicing */
  from: 'user' | 'other'
  /** widest the bubble may grow (px) */
  maxWidth: number
  fontsReady: boolean
}

// A chat bubble that shrink-wraps its text using pretext (no DOM measurement):
// we lay the body text out at maxWidth, then set the bubble to the widest line so
// it hugs the content exactly — same trick as PoemText, body face instead of display.
export function Bubble({ text, from, maxWidth, fontsReady }: Props) {
  const contentWidth = useMemo(() => {
    if (!fontsReady) return maxWidth
    const { lines } = getLines(text, BODY_FONT, maxWidth, BODY_LINE_HEIGHT)
    const widest = lines.reduce((m, l) => Math.max(m, l.width), 0)
    return Math.ceil(widest) + 1 // +1 guards against sub-pixel wrap
  }, [text, maxWidth, fontsReady])

  return (
    <div className={`bubble bubble--${from}`} style={{ maxWidth: contentWidth }}>
      {text}
    </div>
  )
}
