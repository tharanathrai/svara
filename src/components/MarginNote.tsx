import type { CoachFlag, CoachResult } from '../agent/types'

// The coach's inference, set literally in the margin like an editor's annotation.
// Quiet graphite; the flag is the only place a word of judgment shows.

const FLAG_LABEL: Record<CoachFlag, string> = {
  buried_ask: 'buried ask',
  ultimatum: 'ultimatum',
  apology_spiral: 'apology spiral',
  blame: 'blame',
  clear: 'clear',
  none: '—',
}

// 'clear' is the one good flag; everything else is a thing to watch (redline).
function flagTone(flag: CoachFlag): 'good' | 'watch' | 'neutral' {
  if (flag === 'clear') return 'good'
  if (flag === 'none') return 'neutral'
  return 'watch'
}

export function MarginNote({ coach }: { coach: CoachResult }) {
  const tone = flagTone(coach.flag)
  return (
    <aside className="margin-note" aria-label="what your draft implies">
      <span className={`margin-flag margin-flag--${tone}`}>
        {FLAG_LABEL[coach.flag]}
      </span>
      <p className="margin-implies">{coach.implies}</p>
      {coach.nudge && <p className="margin-nudge">{coach.nudge}</p>}
    </aside>
  )
}
