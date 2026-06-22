# ARCHITECTURE — svara

Small, honest, demo-ready. No database, no auth, no backend beyond a thin key-hiding
proxy.

---

## 1. Stack

- **Vite + React + TypeScript** — fast dev, records cleanly.
- **[`@chenglou/pretext`](https://github.com/chenglou/pretext)** — text measurement &
  layout; powers every typographic effect. `npm install @chenglou/pretext`.
- **Anthropic API** — the agent's brain, via a tiny local proxy.
- **Framer Motion** (or hand-rolled CSS transitions) — for the reveal sequencing.
- **No DB.** Optional `localStorage` to let a user re-open their last card.

Runtime note: pretext needs `Intl.Segmenter` and Canvas 2D `measureText` — both present
in every modern browser, so all layout math runs client-side. Use a **named font**
(not `system-ui`) so measurement is accurate; load the display + body webfonts before
first measure.

## 2. Shape of the app

```
src/
  agent/
    client.ts          // calls the proxy, parses + validates JSON, retries once
    prompts.ts         // system prompt + per-mode message assembly
    types.ts           // TranslateResult | SparResult | CoachResult | RedirectResult
  pretext/
    measure.ts         // thin wrappers over prepare/layoutWithLines/walkLineRanges
    useReveal.ts       // hook: returns balanced lines + per-line reveal timing
    useMeasuredHeight  // hook: target height for jank-free reflow animations
  components/
    PoemText.tsx       // the signature component (see §4)
    Bubble.tsx         // chat bubble, shrink-wrapped via pretext
    MarginNote.tsx     // the coach's inline inference
    ShareCard.tsx      // before/after, exportable to image
  phases/
    Setup.tsx  Draft.tsx  Substance.tsx  Arena.tsx  Reveal.tsx
  state/
    machine.ts         // the 5-phase state machine
    store.ts           // session state (scenario, drafts, transcript)
  App.tsx
server/
  proxy.ts             // holds the API key, forwards to Anthropic
```

## 3. The state machine

```
SETUP ──(3 answers)──► DRAFT ──(submit raw)──► SUBSTANCE
                                                   │
                          ┌── "keep my words" ─────┤
                          │                         └── "start from this"
                          ▼                                    │
                        ARENA ◄──────────────────────────────-┘
                          │  (loop ~3 turns: user reply → spar + coach)
                          ▼
                        REVEAL ──► (export card / restart)

  any phase ──(safety signal in agent output: mode==="redirect")──► REDIRECT screen
```

Session state held in `store.ts`:
```ts
type Session = {
  phase: 'setup'|'draft'|'substance'|'arena'|'reveal'|'redirect'
  scenario: { who: string; situation: string; outcome: string; preset?: string }
  rawDraft: string
  substance?: TranslateResult
  startFrom: 'clean'|'mine'
  transcript: { role: 'user'|'other'; text: string }[]
  coach?: CoachResult
  finalVersion?: string
}
```

## 4. How pretext is wired in (the craft)

The one component that earns the library: **`PoemText`**. It renders a block of text
as balanced, hand-set lines that can reveal one at a time.

**Step 1 — find balanced lines (before rendering).**
```ts
import { prepareWithSegments, walkLineRanges, layoutWithLines } from '@chenglou/pretext'

// Try a few widths; pick the one whose line count is "nice" (balanced, no orphan).
function balancedWidth(text: string, font: string, min: number, max: number) {
  const prepared = prepareWithSegments(text, font)
  let best = max
  for (let w = max; w >= min; w -= 8) {
    let lineCount = 0
    walkLineRanges(prepared, w, () => { lineCount++ })
    // heuristic: prefer the narrowest width that doesn't add a line vs. max,
    // and avoid a last line with a single short word.
    if (isBalanced(prepared, w, lineCount)) best = w
  }
  return best
}
```

**Step 2 — get the actual lines at that width.**
```ts
const prepared = prepareWithSegments(text, font)
const { lines } = layoutWithLines(prepared, chosenWidth, lineHeight)
// lines: { text, width, start, end }[]  → render each <span> and stagger its fade-in
```

**Step 3 — reveal line by line.** Because we *know the lines ahead of render*, we map
each to a motion element with an increasing delay. No measuring the DOM, no reflow, no
flicker — the core reason CSS alone can't do this cleanly.

**Bubbles** use the same idea via `layout()` for height, or the
`@chenglou/pretext/rich-inline` helper when a bubble contains chips/mentions, so each
bubble shrink-wraps its content exactly.

**Jank-free streaming:** before animating a reply in, call `layout(prepared, width,
lineHeight)` to get the final `height`, set the container to that height, and animate —
the layout never jumps mid-stream.

> Keep one font string source of truth and sync it to CSS exactly (`"600 32px
> Fraunces"`), or measurement and render drift.

## 5. Agent client (parsing defensively)

```ts
async function callAgent(mode: Mode, session: Session): Promise<AgentResult> {
  const res = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, session }),
  })
  const data = await res.json()
  const text = data.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('')
  return parseStrict(text) // strips stray ``` fences, JSON.parse in try/catch
}
// On parse failure: one retry with a "return valid JSON only" nudge, then a friendly error state.
```

The proxy (`server/proxy.ts`) is ~30 lines: read `ANTHROPIC_API_KEY` from env, forward
the messages + system prompt to the Anthropic Messages endpoint, return the response.
**The key never reaches the browser.** For a purely local demo this can be a Vite dev
middleware instead of a separate server.

## 6. Statelessness

The agent has no memory between calls. Every request sends: the system prompt, the
scenario context, the relevant transcript, and the current `mode`. Treat each call as
self-contained. (This is also why the structured-output contract matters — the *app* is
the memory, not the model.)

## 7. Export (the share card)

`ShareCard.tsx` renders the before/after at two aspect ratios (9:16 for Reels, 1:1 for
LinkedIn). Export via `html-to-image` (or a `<canvas>` draw) to PNG. Lines on the card
are laid out with pretext so the typesetting on the exported image matches the app
exactly — balanced, no orphans.

## 8. Performance & accessibility floor

- Memoize `prepare`/`prepareWithSegments` per (text, font) — the README warns not to
  re-run preparation; only re-run `layout` on width change.
- `prefers-reduced-motion`: skip the staggered reveal, show text at once.
- Visible keyboard focus on every control; inputs labelled; the redirect screen is
  reachable and legible.
- Responsive down to a phone width (the Reels recording is portrait anyway).
