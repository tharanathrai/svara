# svara

> Say what you actually mean — then learn to hold it.

svara is a communication-craft tool. You bring a hard message (a boundary, an
ask, a disagreement). svara does two things: it **drills your draft down to its
real substance**, and then it **argues back** — playing a fair, respectful version
of the person on the other end — so you can practice landing your point clearly and
kindly before you ever hit send.

It is **not** a therapy app and not a replacement for a human. It coaches *how you
say things*, not *what you should feel or do*.

---

## Why this repo exists

This is a 2–3 day MVP built to be **talked about**: a sharp idea, a real first
agent, and one genuinely uncommon technical choice. The showcase is a short,
unvoiced, type-driven video designed for LinkedIn and Reels.

Two talking points come out of it:

1. **My first agent** — a single Claude-powered agent with three modes (translate,
   spar, coach), structured outputs, and a deliberate "craft-not-therapy" guardrail.
2. **An unusual library used well** — [`@chenglou/pretext`](https://github.com/chenglou/pretext),
   a text *measurement & layout* engine, powers the entire poem-post aesthetic:
   line-by-line reveals, balanced typesetting, and zero-jank reflow while the agent
   "thinks." The signature look of the app *is* a text-layout problem, and pretext
   is the best tool in the world for it.

---

## Read these in order

| Doc | What it covers |
|-----|----------------|
| [`docs/PRD.md`](docs/PRD.md) | The product: problem, users, the core loop, scope, success metrics, positioning. |
| [`docs/AGENT.md`](docs/AGENT.md) | How the agent behaves, its three modes, the structured outputs, the guardrails, and the **actual system prompt**. |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | The stack, how pretext is wired in, the state machine, and the data shapes. |
| [`docs/BUILD_PLAN.md`](docs/BUILD_PLAN.md) | Hour-budgeted 3-day plan, de-risking order, and a definition of done. |
| [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) | Shot-by-shot showcase script for Reels + LinkedIn, plus caption/post copy. |
| [`CLAUDE.md`](CLAUDE.md) | Operating instructions for building this in Claude Code. |

## Name

**svara** is the name. (Alternates once considered: *Throughline*, *Candor*,
*Steelman*, *Unsaid*.) The name appears on the share card.
