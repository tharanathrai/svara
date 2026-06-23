// How hard the other person is pushing, 0.0–1.0. The one place resistance shows
// as the redline — earned, not decorative. On the Day-3 cut list, so it's isolated.

export function ResistanceMeter({ value }: { value: number }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div className="resistance" title={`resistance ${pct}%`}>
      <span className="resistance-label">holding firm</span>
      <span
        className="resistance-track"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="resistance"
      >
        <span className="resistance-fill" style={{ width: `${pct}%` }} />
      </span>
    </div>
  )
}
