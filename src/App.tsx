import { useEffect, useState } from 'react'
import { PoemText } from './components/PoemText'
import { loadFonts } from './pretext/fonts'
import './App.css'

// Day-1 de-risk spike. Goal: prove pretext gives balanced line breaks we can
// reveal one at a time with NO flicker and NO reflow. See docs/BUILD_PLAN.md Day 1 Block A.

const SAMPLE_SUBTEXT =
  "You're not asking for a chore chart. You're asking to feel like a team."

const SAMPLE_PARAGRAPH =
  'You have planned the last several things, alone, and it has quietly worn you down. ' +
  'It is fair to want the next one to feel shared — a team, not a manager handing out tasks.'

function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduce(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduce
}

export default function App() {
  const [fontsReady, setFontsReady] = useState(false)
  const [maxWidth, setMaxWidth] = useState(560)
  const [revealKey, setRevealKey] = useState(0)
  const prefersReduced = usePrefersReducedMotion()
  const [forceReduce, setForceReduce] = useState(false)
  const reduceMotion = prefersReduced || forceReduce

  useEffect(() => {
    loadFonts().then(() => setFontsReady(true))
  }, [])

  return (
    <main className="spike">
      <header className="bar">
        <span className="brand">svara</span>
        <span className="tag">pretext spike — word cascade · balanced wrap</span>
      </header>

      <section className="stage">
        <p className="label">Subtext (the screenshot line)</p>
        <PoemText
          text={SAMPLE_SUBTEXT}
          maxWidth={maxWidth}
          revealKey={`s:${revealKey}`}
          reduceMotion={reduceMotion}
          fontsReady={fontsReady}
        />

        <p className="label">Balanced paragraph</p>
        <PoemText
          text={SAMPLE_PARAGRAPH}
          maxWidth={maxWidth}
          revealKey={`p:${revealKey}`}
          reduceMotion={reduceMotion}
          fontsReady={fontsReady}
        />
      </section>

      <section className="controls">
        <button type="button" onClick={() => setRevealKey((k) => k + 1)}>
          Replay reveal
        </button>
        <label>
          max width <strong>{maxWidth}px</strong>
          <input
            type="range"
            min={280}
            max={720}
            step={8}
            value={maxWidth}
            onChange={(e) => setMaxWidth(Number(e.target.value))}
          />
        </label>
        <label className="check" title="Simulates the OS 'prefers-reduced-motion' accessibility setting: the cascade is skipped and all words appear at once. Re-reveals on toggle so you can see the difference.">
          <input
            type="checkbox"
            checked={forceReduce}
            onChange={(e) => {
              setForceReduce(e.target.checked)
              setRevealKey((k) => k + 1) // re-fire so the effect is visible now
            }}
          />
          test reduced-motion (a11y)
        </label>
        <span className="status">
          {fontsReady ? 'fonts ready' : 'loading fonts…'}
          {prefersReduced ? ' · OS prefers reduced motion' : ''}
        </span>
      </section>
    </main>
  )
}
