# PRD — svara

**Status:** MVP, build in 2–3 days
**Owner:** you
**One-liner:** Say what you actually mean — then practice holding it against fair pushback.

---

## 1. The problem

People rarely struggle to *have* a boundary or a point. They struggle to *say* it.
Under pressure we do one of two things: we **hedge** ("hey so no worries at all if
not but I was kind of wondering maybe…") until the actual ask disappears, or we
**overcorrect** into something sharper than we mean. And because we rehearse alone,
the first time our message meets resistance is live, with the real person, when the
stakes are highest.

There is no low-stakes place to (a) see what you're *actually* trying to say
underneath the hedging, and (b) practice saying it against someone who pushes back
fairly.

## 2. The insight (and the thesis worth going viral on)

> Most "communication problems" are a gap between the message you sent and the
> message you meant. Close that gap in private, against resistance, and the real
> conversation gets easier.

This is relatable, non-cringe, and visual: the transformation from a hedged blob of
text into a clear, kind, firm sentence is something people *want to screenshot*.

## 3. What svara is — and isn't

**Is:** a communication-craft coach. It works on wording, structure, clarity, and
composure under pushback.

**Is not:** therapy, a mental-health tool, or a relationship-verdict machine. It will
not tell you whether to leave someone, diagnose anyone, or help you manipulate,
guilt-trip, or "win." When a request crosses into those areas it names the line and
redirects to real human support. *This boundary is a feature and a talking point, not
a disclaimer.*

## 4. Target users

- **Primary (for reach):** people in their 20s–30s who live on LinkedIn/IG, care
  about communication, therapy-literate but not in crisis — the audience that shares
  "I wish I'd known this sooner" content.
- **Secondary (the real goal):** recruiters and hiring managers who land on the post,
  watch the demo, and think *"this person can frame a problem, ship fast, and make a
  weird technical choice pay off."*

The product is built for the primary audience; the **narrative** is built for the
secondary.

## 5. The core loop (MVP)

One loop, one wow moment. Five phases:

```
  SETUP  ──►  DRAFT  ──►  SUBSTANCE  ──►  ARENA  ──►  REVEAL
  3 Qs        raw msg     drill-down      spar        before / after
```

1. **Setup** — three calm, one-at-a-time questions, revealed poem-style:
   - *Who is this with?*
   - *What's the situation?*
   - *What outcome do you want?*

2. **Draft** — you type the message the way you'd *actually* send it. Hedging
   encouraged; that's the raw material.

3. **Substance** (translate mode) — the agent drills your draft down to what you're
   really saying, shown as a **blend of two reads**:
   - **NVC structure:** observation → feeling → need → request (the clean skeleton).
   - **Subtext read:** the thing you're implying but not saying out loud.
   You decide: *"Start from this"* (adopt the clear version) or *"Keep my words"*.

4. **Arena** (spar mode — the hero) — you state your boundary/point. The agent plays
   a **fair, respectful version of the other person**: it pushes back with valid
   counterarguments, concedes your good points, and holds firm on its reasonable
   ones. You refine your reply across ~3 turns. In the margin, a **coach** quietly
   surfaces what each of your drafts *implies* (Grammarly-style inference) — e.g.
   "this reads as an ultimatum," "you buried the ask again."

5. **Reveal** — the money shot: your **original hedged text** beside your **final
   clear version**, set as a shareable card. This is the screenshot moment.

## 6. Feature scope

### In (MVP)
- The five-phase loop above.
- **Four built-in scenario presets** (all shippable, all demo-able):
  partner/SO boundary · pushing back on a manager · a friend who oversteps ·
  roommate/living-situation conflict.
- Open text input (NLP shines on real, messy input).
- Structured substance breakdown (NVC + subtext) rendered in the poem aesthetic.
- Sparring agent with adjustable resistance (default: firm-but-fair).
- Margin coach with inline "what this implies" inference.
- Before/After share card, exportable as an image (vertical + square).
- The pretext-powered typesetting: line-by-line reveal, balanced lines, no jank.

### Out (explicitly, for now)
- Accounts, auth, persistence beyond `localStorage`.
- Voice / audio.
- Mobile-native app (responsive web only).
- History, analytics dashboards, sharing backends.
- Multi-party or group scenarios.
- Real-person impersonation (the sparring partner is a fair archetype, never a
  specific named person).

## 7. Design direction — "the editor's margin"

The look is **type-forward, poem-post calm**, but with a specific point of view so it
doesn't read as the generic cream-serif default. The organizing metaphor is **a
manuscript being revised**: ink on paper, marginal annotations, and the single
meaningful use of a "redline" — words that get struck through and rewritten. Editing
*is* the brand, so the one bold color is earned, not decorative.

- **Palette (4–6 named values):**
  - `paper` `#FBF9F4` — cool off-white, not warm cream
  - `ink` `#1A1A17` — near-black body
  - `graphite` `#6B6862` — muted captions / margin notes
  - `redline` `#C2412D` — used *only* for strikethrough / "what you cut" / resistance
  - `wash` `#ECE7DC` — quiet panel fill
- **Type:**
  - *Display:* a high-contrast serif with real personality (e.g. **Fraunces** or
    **Spectral**) — used large, with restraint, for the substance reveals and the
    share card.
  - *Body / UI:* a clean grotesque (e.g. **Inter** or **Söhne**-like) for controls,
    inputs, margin notes.
  - *Utility:* the body face at small size for labels.
- **Signature element:** the **line-by-line reveal of balanced, hand-set text** — each
  line of the substance fades up in sequence, lines balanced so no orphan word
  dangles. This is the thing people remember, and it is exactly what pretext enables.
- **Motion:** restrained. The reveal sequence and the strikethrough→rewrite of the
  share card are the only orchestrated moments. Everything else is quiet. Respect
  `prefers-reduced-motion`.

> Build-time note: when implementing UI, consult the `frontend-design` skill and keep
> the boldness spent in one place (the reveal). Quiet everywhere else.

## 8. Why pretext (the technical-capabilities pitch)

The aesthetic isn't decoration laid on top — it *is* a text-layout problem, and that's
the honest case for the library:

1. **Line-by-line reveal needs line breaks known *before* render.** To fade in a poem
   one line at a time, you must know where each line wraps ahead of time. Pretext's
   `layoutWithLines` / `walkLineRanges` returns exact line breaks at a given width —
   pure arithmetic, no DOM. CSS can't tell you this without rendering first and
   measuring (reflow + jank).
2. **Balanced / shrink-wrapped lines are the poem-post look.** By walking line ranges
   across candidate widths you can pick the width that yields balanced lines and a
   container that hugs the text — the README calls this out directly as a use case.
3. **Zero layout shift while the agent streams.** As replies stream and inline hints
   appear, pretext computes the final height *without* triggering reflow, so the UI
   animates to a known height with no scroll jump.
4. **Correct for the messy real world for free.** Emoji, other languages, RTL — if a
   user types any of it, layout stays correct. A clean "it just works" line for the
   write-up.

The pitch in one sentence: *"The entire signature aesthetic — poem-style reveals,
balanced typesetting, jank-free reflow — is line-level typesetting, and I used the
best text-layout engine there is to do it."*

## 9. Success metrics

This is a portfolio/reach play, so metrics are about attention and signal, not retention.

- **Primary:** the demo gets watched and shared (saves > likes is the real signal on
  IG/LinkedIn). Target: it gets *one* "how did you build this?" comment.
- **Secondary:** at least one recruiter/hiring-manager inbound traceable to the post.
- **Build metric:** shipped and recorded within 3 days, with the pretext reveal
  visibly smooth on camera.
- **Quality bar:** a stranger watching with no sound understands the loop and feels
  the before/after.

## 10. Risks & mitigations

| Risk | Mitigation |
|------|------------|
| pretext behaves differently than assumed | **De-risk first.** Day 1 hour 1 is a pretext spike proving line-by-line reveal + balanced text. Plan B: pre-measure once and animate via CSS clip with known heights. |
| Agent gives therapy-shaped answers | Guardrails in the system prompt + a redirect path; tested against probe prompts (see AGENT.md §6). |
| Demo feels preachy / cringe | The agent is the *opponent*, not a guru. The user is the hero. Copy stays plain, never inspirational-quote. |
| Live run flops on camera | Demo is **scripted** around one hero scenario; the other three appear as a fast before/after montage. |
| API key in the browser | Calls go through a thin local proxy; key never ships to client (see ARCHITECTURE.md). |

## 11. Open decisions (pick before recording)
- ~~Final name~~ — decided: **svara**.
- Display typeface (default: **Fraunces**).
- Which scenario is the *deep* hero run in the video (default: partner/SO — most
  relatable for reach).
