# BUILD PLAN — svara (3 days)

Budgeted for ~7 focused hours/day. The order is deliberate: **de-risk the two
unknowns first** (pretext behaving as assumed, and the agent returning clean JSON),
because everything aesthetic and everything demo-able sits on top of those two.

Golden rule for a 2–3 day ship: **horizontal before vertical.** Get the whole loop
working ugly end-to-end by mid-Day-2, then spend the rest making it beautiful. Never
polish a phase that isn't wired up yet.

---

## Day 1 — Prove the risky parts, then scaffold (≈7h)

**Block A — pretext spike (1.5h) · do this first.**
The whole aesthetic depends on one assumption: that we can get balanced line breaks and
reveal them one at a time. Prove it in isolation before anything else.
- [ ] `npm install @chenglou/pretext`, load Fraunces + Inter webfonts.
- [ ] Render a paragraph as discrete lines via `prepareWithSegments` + `layoutWithLines`.
- [ ] Stagger each line's fade-in. Confirm: no flicker, no reflow.
- [ ] Implement `balancedWidth()` and confirm orphan-line avoidance visibly works.
- [ ] **Gate:** if line-by-line reveal looks great → continue. If not → switch to Plan B
      (pre-measure once, animate fixed heights) and note it; don't lose more than 30
      min deciding.

**Block B — agent spike (1.5h).**
- [ ] Stand up the proxy (`server/proxy.ts` or Vite middleware) with the key in env.
- [ ] Drop in the system prompt from AGENT.md.
- [ ] Hit `translate` once with a hand-written messy draft; confirm clean JSON parses.
- [ ] Add `parseStrict` + one retry. Confirm `spar` and `coach` shapes too.
- [ ] **Gate:** structured outputs land reliably → continue.

**Block C — scaffold + design tokens (2h).**
- [ ] Vite + TS app, the folder structure from ARCHITECTURE §2.
- [ ] Tokens (palette, type scale) from PRD §7 as CSS variables.
- [ ] State machine + store skeleton with the five phases stubbed.

**Block D — static screens, no logic (2h).**
- [ ] Build each phase as a static, beautiful screen with dummy data: Setup, Draft,
      Substance, Arena, Reveal. Wire navigation only.
- [ ] This is your visual target; you'll pour real data into these shells tomorrow.

**End of Day 1:** pretext reveal proven, agent returns clean JSON, all five screens
exist and look right with fake data.

---

## Day 2 — Wire the whole loop end-to-end (≈7h)

**Block A — Setup → Draft → Substance (2h).**
- [ ] Three one-at-a-time questions feeding `scenario`.
- [ ] Raw draft input → `translate` call → render NVC + subtext in `PoemText`.
- [ ] "Start from this" vs "Keep my words" branch sets `startFrom`.

**Block B — Arena, the hero (2.5h).**
- [ ] User reply → `spar` call → render the other person's bubble + resistance meter.
- [ ] Parallel `coach` call → `MarginNote` shows what the draft implies.
- [ ] Loop for ~3 turns; keep the transcript in state.
- [ ] Tune the system prompt against the four presets until pushback feels *fair*, not
      mean and not a pushover. This tuning is where the magic is — budget for it.

**Block C — Reveal + share card (1.5h).**
- [ ] Before/After card: original `rawDraft` vs `finalVersion`, set in `PoemText`.
- [ ] Strikethrough animation driven by `what_got_cut`.
- [ ] Export to PNG at 9:16 and 1:1.

**Block D — the four presets + safety pass (1h).**
- [ ] Seed partner / manager / friend / roommate presets (prefilled scenario + a
      believable messy draft for each).
- [ ] Run the AGENT.md §6 probe set; confirm clean redirects. Render the redirect
      screen.

**End of Day 2:** the entire loop works, ugly-ish but real, on all four scenarios,
with safety holding.

---

## Day 3 — Polish, then capture (≈7h)

**Block A — motion & detail polish (2.5h).**
- [ ] The reveal sequencing timing (this is the screenshot moment — get it *just* slow
      enough to feel deliberate, not sluggish).
- [ ] Bubble shrink-wrap, margin-note entrance, resistance meter easing.
- [ ] `prefers-reduced-motion`, focus states, mobile/portrait layout.
- [ ] Remove one thing (Chanel rule): cut the weakest effect.

**Block B — dry runs (1h).**
- [ ] Run the hero scenario start-to-finish 3–4 times. Lock the exact inputs you'll
      type on camera (see DEMO_SCRIPT.md). Pre-warm fonts so first measure isn't slow.

**Block C — record (1.5h).**
- [ ] Screen-record the hero run at portrait, plus the three other before/after cards.
- [ ] Capture a few clean B-roll passes of just the reveal animation.

**Block D — edit + ship (2h).**
- [ ] Cut the Reel (9:16) and the LinkedIn version (1:1 or 16:9) per DEMO_SCRIPT.md.
- [ ] On-screen type does the talking (no VO). Add music.
- [ ] Write the caption/post from DEMO_SCRIPT §5. Push the repo public with the README.

**End of Day 3:** posted.

---

## Definition of done (MVP)
- A stranger can run the loop on one scenario without instructions.
- The line-by-line reveal is visibly smooth on camera.
- The before/after card exports cleanly at both ratios.
- The four presets work; the four probe prompts redirect cleanly.
- The video is cut and the post copy is written.

## Cut list (if you fall behind, drop in this order)
1. The 1:1 LinkedIn cut (post the Reel everywhere first).
2. PNG export → just screen-record the card instead.
3. Drop from 4 presets to 2 (partner + manager).
4. Drop the live resistance meter (keep the number out of the UI).
**Never cut:** the substance reveal, the sparring loop, the before/after. Those three
are the product.
