// Single source of truth for font strings.
// These MUST stay in exact sync with CSS (weight, size, family) or pretext's
// canvas measurement drifts from what the browser paints. See docs/ARCHITECTURE.md §4.
export const DISPLAY_FONT = '600 32px Fraunces'
export const DISPLAY_LINE_HEIGHT = 42 // px, matches CSS line-height on .poem

export const BODY_FONT = '400 16px Inter'
export const BODY_LINE_HEIGHT = 24 // px, matches 16px/1.45 body leading, rounded

// Resolve before first pretext measure so measureText sees the real face, not a fallback.
export async function loadFonts(): Promise<void> {
  await Promise.all([
    document.fonts.load(DISPLAY_FONT),
    document.fonts.load(BODY_FONT),
  ])
  await document.fonts.ready
}
