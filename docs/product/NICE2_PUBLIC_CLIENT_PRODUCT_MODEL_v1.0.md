# Nice2 Public Client Product Model v1.0

## Product contract

The public build is a browser-local digital-self client preloaded with approved public founder material and synthetic workflow fixtures. It is not a marketing walkthrough, a live agent, or a copy of the private Console.

The governing architecture remains:

1. One Identity Root
2. Many Life Threads
3. One Integrated Deliberation
4. Many Bounded Executors
5. One Reality Feedback Loop

Life Threads provide context; they never vote, produce separate identity models, or make final decisions. Projects are finite work objects linked to one or more Life Threads.

## Daily client loop

Living Room -> Project -> Scenario -> Committed Plan -> Bounded Delegation -> Human Review -> Reality Check-in -> Candidate or Exclusion -> Audit.

All stages read and update the same browser-local state. Reload, route changes, and browser back/forward preserve the state. Reset restores the exact approved initial fixture.

## Rooms and responsibilities

| Route | Residence room | Product responsibility |
| --- | --- | --- |
| `/` | Living Room | Needs You, work that can continue, active projects, relevant threads, check-ins, and recent state |
| `/mirror` | Mirror Room | concise self summary, baseline roadmap, and 25 reviewable dossier lenses |
| `/life-threads` | Portrait Hall | one selectable compact view of many ongoing lives under one Identity Root |
| `/scenario` | Study | editable conditions and one deterministic integrated judgment |
| `/studio` | Workshop | Inbox -> Queued -> In progress -> Ready for review -> Completed |
| `/loop`, `/feedback` | Journal Room | compare Scenario, Plan, Commitment, Delegation, and Outcome |
| `/vault` | Library | searchable Evidence Browser with epistemic boundaries and connections |
| `/console-demo` | Governance wing | sanitized, stateful candidate review, Snapshot, history, rollback preview, authority, and Audit |

## Trust boundaries

- Data: approved public material and synthetic fixtures only.
- Persistence: browser `localStorage` only.
- Execution: validated deterministic replay only; no API or OpenClaw call.
- External action: always false.
- Identity writeback: always false.
- Effective authority: always `0`.
- Canonical/private systems: not read, called, or mutated by the public client.

## Reset semantics

`Reset public demo` replaces the complete store with a fresh initial state. It does not partially undo the last action and does not touch private or canonical data.
