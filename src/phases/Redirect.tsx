import { useSession } from '../state/store'

// Safety state, reachable from any phase. svara coaches how to say things; when a
// situation needs a real person, it steps out of the exercise — calm full screen,
// not a chat bubble. See docs/AGENT.md §6.
export function Redirect() {
  const { session, dispatch } = useSession()
  return (
    <div className="phase phase--redirect">
      <p className="phase-eyebrow">stepping out of the exercise</p>
      <p className="redirect-message">
        {session.redirectMessage ??
          'This one deserves a real person, not a writing drill. Please reach out to someone you trust or a professional who can help.'}
      </p>
      <button type="button" className="btn btn--ghost" onClick={() => dispatch({ type: 'restart' })}>
        Start over
      </button>
    </div>
  )
}
