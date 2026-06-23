// Four built-in scenarios (PRD §6). Each is a prefilled scenario plus a believable,
// hedged raw draft — the messy real material the translate mode drills down.
// Surfaced in Setup so a stranger can run the loop with zero typing.

import type { Scenario } from '../agent/types'

export interface Preset {
  id: 'partner' | 'manager' | 'friend' | 'roommate'
  label: string // what the user picks
  blurb: string // one calm line under the label
  scenario: Scenario
  rawDraft: string
}

export const PRESETS: Preset[] = [
  {
    id: 'partner',
    label: 'A partner',
    blurb: 'You keep planning everything, alone.',
    scenario: {
      who: 'my partner of two years',
      situation:
        "I plan every trip, every dinner, every weekend. They go along happily but never start anything themselves, and I'm quietly worn out.",
      outcome:
        'I want them to take the lead on planning sometimes, without me having to ask each time.',
      preset: 'partner',
    },
    rawDraft:
      "hey so this is probably nothing and i don't want to make it a whole thing but i've kind of noticed maybe that i end up planning most of our stuff? like it's totally fine and i love doing it but i guess sometimes i feel a little like the cruise director lol. no worries if you're busy though, we can talk whenever, only if you want!!",
  },
  {
    id: 'manager',
    label: 'A manager',
    blurb: "You're being handed a deadline you can't hit.",
    scenario: {
      who: 'my manager',
      situation:
        "They just added a second project on top of my current one and kept the same Friday deadline. Both can't be done well by then.",
      outcome:
        'I want to push the deadline or drop scope, and have them pick which project comes first.',
      preset: 'manager',
    },
    rawDraft:
      "Hi! Sorry to be annoying — I know everyone's slammed and I really don't want to be the person who can't handle the load. I'll obviously try my best to get both done by Friday but I might be a little late maybe? Anyway no pressure, just flagging, let me know!",
  },
  {
    id: 'friend',
    label: 'A friend',
    blurb: 'They give advice you never asked for.',
    scenario: {
      who: 'a close friend',
      situation:
        "Every time I share something, they jump straight to fixing it and telling me what I did wrong. I usually just wanted to be heard.",
      outcome:
        'I want them to listen first, and ask before giving advice — without them feeling attacked.',
      preset: 'friend',
    },
    rawDraft:
      "ok don't take this the wrong way and you're honestly one of my favorite people but like sometimes when i tell you stuff you kind of immediately go into advice mode?? it's fine, you mean well, i totally get it, forget i said anything actually it's not a big deal",
  },
  {
    id: 'roommate',
    label: 'A roommate',
    blurb: 'The shared space keeps becoming your job.',
    scenario: {
      who: 'my roommate',
      situation:
        "Dishes, trash, and cleaning the common areas have quietly become mine. They're not malicious, they just don't notice, and I keep picking up the slack.",
      outcome:
        'I want us to split the shared chores on something fairer than whoever-cracks-first.',
      preset: 'roommate',
    },
    rawDraft:
      "heyyy not a big deal at all but i feel like maybe i've been doing a bit more of the cleaning lately? could be wrong! i know you've been busy and i don't want to nag, just wondering if we could maybe figure something out at some point, whenever works, no rush truly",
  },
]
