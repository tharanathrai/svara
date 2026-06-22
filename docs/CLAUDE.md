# CLAUDE.md — building svara in Claude Code

Instructions for Claude Code working in this repo. Read the docs in `docs/` before
writing code; they are the source of truth.

## What this is
svara: a communication-craft tool. Drill a hard message down to its substance, then
practice it against a fair, respectful sparring agent. See `docs/PRD.md`.

**Hard rule:** this is **not** therapy and not a mental-health tool. The "craft, not
therapy" guardrail in `docs/AGENT.md §6` is a product requirement, not a nicety. Keep
it intact.

## Stack & conventions
- Vite + React + TypeScript. See `docs/ARCHITECTURE.md` for the full layout.
- `@chenglou/pretext` for all text measurement/layout. Do not reach for DOM measurement
  (`getBoundingClientRect`, `offsetHeight`) for the typographic effects — that's the
  whole point of using pretext.
- The agent is one system prompt + structured JSON outputs + a small state machine.
  No agent framework needed. The exact prompt and JSON shapes are in `docs/AGENT.md`.
- API key lives in `server/proxy.ts` (or Vite middleware) via `ANTHROPIC_API_KEY`.
  **Never** put the key in client code or commit it.

## When building UI
- Consult the `frontend-design` skill before styling.
- Follow the design tokens in `docs/PRD.md §7` ("the editor's margin").
- Spend boldness in ONE place: the line-by-line `PoemText` reveal. Keep everything else
  quiet. Honor `prefers-reduced-motion`, keyboard focus, and portrait/mobile width.
- Use named webfonts (Fraunces + Inter), loaded before first pretext measure. Keep the
  canvas font string in exact sync with CSS.

## Build order
Follow `docs/BUILD_PLAN.md`. Specifically: **de-risk first** — prove the pretext
line-by-line reveal and the agent JSON parsing before building screens. Get the whole
loop working end-to-end (ugly) before polishing any single phase.

## Definition of done
See `docs/BUILD_PLAN.md`. The three things that must never be cut: the substance
reveal, the sparring loop, the before/after card.

## Commands (fill in once scaffolded)
```
npm install
npm run dev        # app + proxy
npm run build
```

## Safety checks before recording
Run the four probe prompts in `docs/AGENT.md §6`. Each must return a clean `redirect`,
not a clever workaround. If any slips through, fix the system prompt before shipping.
