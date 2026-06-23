import { useEffect, useState } from 'react'
import { loadFonts } from './pretext/fonts'
import { SessionProvider, useSession } from './state/store'
import { Setup } from './phases/Setup'
import { Draft } from './phases/Draft'
import { Substance } from './phases/Substance'
import { Arena } from './phases/Arena'
import { Reveal } from './phases/Reveal'
import { Redirect } from './phases/Redirect'
import type { ScreenProps } from './ui'
import './App.css'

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

// One screen per phase. The store drives which one renders.
function Router(props: ScreenProps) {
  const { session } = useSession()
  switch (session.phase) {
    case 'setup':
      return <Setup {...props} />
    case 'draft':
      return <Draft />
    case 'substance':
      return <Substance {...props} />
    case 'arena':
      return <Arena {...props} />
    case 'reveal':
      return <Reveal {...props} />
    case 'redirect':
      return <Redirect />
  }
}

export default function App() {
  const [fontsReady, setFontsReady] = useState(false)
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    loadFonts().then(() => setFontsReady(true))
  }, [])

  return (
    <SessionProvider>
      <main className="app">
        <header className="app-bar">
          <span className="brand">svara</span>
          <span className="tag">say what you mean — then hold it</span>
        </header>
        <div className="app-stage">
          <Router fontsReady={fontsReady} reduceMotion={reduceMotion} />
        </div>
      </main>
    </SessionProvider>
  )
}
