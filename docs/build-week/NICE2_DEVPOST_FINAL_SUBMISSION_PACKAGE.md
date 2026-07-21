# Nice2 — Devpost Final Submission Package

Prepared for manual submission to OpenAI Build Week. This document is submission copy, not authorization to submit on Alina's behalf.

## Submission facts

| Field | Final value |
|---|---|
| Project name | Nice2 |
| Tagline | One you. Many lives. Nice2 turns competing life threads into one integrated decision, then delegates only the work that should not require you. |
| Tagline length | 143 characters |
| Category | Apps for Your Life |
| Team | Individual project |
| Country | Canada |
| Production demo | <https://nice2-public-judge-demo-bonaviaedu-bona-via-edu.vercel.app/> |
| Public repository | <https://github.com/BonaViaEdu/nice2-build-week> |
| Deployed source commit | `4973114f7c579502f99fd833a8d4a5ee0e73239a` |
| Codex feedback Session ID | `019f82a9-64ca-7613-a300-477c30a68fa4` |
| Video URL | `YOUTUBE_URL_REQUIRED` |
| License | MIT |

The Codex Session ID belongs in the Devpost feedback field. It must not be added to the public README.

## Short project description

Nice2 is a decision client for one person living many connected lives. It brings competing life threads into one integrated deliberation, keeps final judgment with the human, delegates only bounded work, and turns real outcomes back into evidence for future decisions.

## Full Devpost description

### Inspiration

The most consequential decisions rarely belong to one project. A career opportunity can compete with health, family, financial stability, creative work, and the kind of person someone is trying to become. Existing productivity tools are good at organizing each stream separately, but separate optimization can produce a bad whole-life decision.

Nice2 began with a simple question: what would a digital self client look like if it understood that there is one person underneath many life threads?

The answer is not another assistant that acts broadly on a user's behalf. It is a system that helps the person see the whole situation, make one integrated judgment, and then delegates only the parts that should not require that person's attention.

### What it does

Nice2 is organized as a private residence with rooms for different kinds of work:

- **Home / Living Room** shows one next move based on the current whole-life state.
- **Decide / Study** turns competing conditions into one integrated recommendation. The person can change conditions, protect what must not be sacrificed, inspect why, and commit the plan.
- **Delegate / Workshop** separates human-only commitments from bounded tasks. In the public demo, the task run is a clearly labeled validated deterministic replay.
- **Reflect / Journal Room** asks what happened, what changed, and what was surprising.
- **Self / Mirror Room** shows one identity root through a compact set of lenses, with a larger dossier available when needed.
- **Evidence / Library** exposes the evidence, contradictions, recent outcomes, and review state behind the system's understanding.
- **Governance Console** demonstrates how a new observation travels from Source to Evidence to Candidate to Human Review to Confirmed Record to Snapshot to a future Nice2 answer.

All rooms share one versioned browser-local state. A committed Scenario updates Home, Studio, Loop, and Audit. A Reality Outcome becomes browser-local Evidence. A Candidate cites that Evidence. Human approval updates the Confirmed Record and Snapshot while preserving the history and audit chain.

The product architecture is:

```text
One Identity Root
Many Life Threads
One Integrated Deliberation
Many Bounded Executors
One Reality Feedback Loop
```

Life Threads contribute context; they never make independent final judgments.

### How we built it

The public client is a static React 19 and TypeScript application built with Vite and deployed on Vercel. A versioned `localStorage` store provides the shared demo state across every route. Reducer-owned transitions handle plans, bounded tasks, outcomes, evidence, candidates, confirmed records, snapshots, audit events, toast/undo, reset, state migration, and corruption recovery.

The public build contains approved public founder material and synthetic fixtures only. It has no public backend, authentication database, model key, private runtime connection, canonical database connection, or OpenClaw connection. The bounded delegation is deterministic so judges can reproduce the same workflow without credentials or paid model calls.

The governance flow is deliberately separate from the identity UI. Nice2 can organize evidence and propose a candidate interpretation, but it cannot approve its own identity changes. Understanding and authority remain separate.

### How Codex was used

Codex was the repository-level engineering environment for the final sprint. It helped inspect the existing architecture, implement and refactor the React/TypeScript client, connect stateful workflows across rooms, add state migration and recovery, create deterministic fixtures and tests, diagnose desktop and mobile issues, run privacy checks, prepare the judge export, and verify the production deployment.

Codex did not choose the founder story or product authority model. The human founder made the core decisions: one identity root, many life threads, one integrated deliberation, bounded delegation, human approval for identity change, and a reality feedback loop.

### How GPT-5.6 was used

GPT-5.6 supported the reasoning-heavy implementation work: translating product decisions into consistent state transitions, checking that Scenario → Studio → Loop formed one workflow, simplifying the integrated decision so it read as a real judgment rather than assembled conditions, and reviewing the evidence lineage from outcome through human approval.

GPT-5.6 is not called by the public application at runtime. Judges do not need an API key, and the demo does not make paid model calls.

### Challenges we ran into

The hardest problem was not generating an answer. It was maintaining one coherent state across several rooms without turning the product into a conventional dashboard or allowing each Life Thread to become its own decision-maker.

A second challenge was demonstrating delegation truthfully. A live worker would make the demo dependent on credentials and introduce unpredictable external behavior. We chose a validated deterministic replay and label it explicitly. This preserves the workflow while keeping the public experience reproducible and safe.

A third challenge was preserving a meaningful governance chain in a browser-only client. Reality outcomes had to become actual Evidence objects, Candidates had to cite those objects, and approval had to update records, snapshots, counts, and audit history together. The final reducer treats this as one lineage instead of unrelated UI effects.

### Accomplishments that we are proud of

- Nice2 feels like a client someone can return to, not a page that only explains an idea.
- One Scenario decision propagates through delegation, feedback, evidence, and governance.
- The product makes the division between **YOU** and **NICE2** visible.
- Identity understanding is inspectable while authority remains human-held.
- The public demo is anonymous, deterministic, resettable, and free of private data and credentials.
- Desktop and mobile share the same complete workflow.

### What we learned

The useful unit of personal AI is not a separate agent for every project. It is one identity-level deliberation with many bounded executors. Context should be integrated before work is delegated.

We also learned that evidence and uncertainty need progressive disclosure. People should see the recommendation and their responsibility first, then open the reasoning when they need it. Governance needs the opposite treatment: lineage, contradiction, history, and authority must remain available for inspection.

Finally, deterministic public demonstrations are not a compromise when they are labeled honestly. They let judges test the product logic without confusing reproducibility with live autonomy.

### What's next for Nice2

The next step is not broader autonomous authority. It is deeper continuity: richer identity lenses, more durable project and outcome history, and carefully bounded executors that remain subordinate to an integrated human-approved plan. Private runtime connections can be added behind the same governance boundaries, while the public client remains a safe demonstration surface.

## Built with

Use these entries in the Devpost **Built With** field:

- GPT-5.6
- Codex
- ChatGPT Live
- React 19
- TypeScript
- Vite
- Node.js
- npm
- Vercel
- Browser `localStorage`
- Deterministic fixtures and replay
- Node test runner
- Python privacy and export tooling

Do not list OpenClaw as a public runtime dependency. It is not connected to the public product.

## Judge instructions

1. Open <https://nice2-public-judge-demo-bonaviaedu-bona-via-edu.vercel.app/>. No account, credential, extension, or API key is required.
2. On Home, open the current next move.
3. In Decide, change one condition and commit the plan.
4. In Delegate, click **Run validated replay**. This is intentionally deterministic and is not presented as live generation.
5. In Reflect, record the outcome and send the evidence-backed candidate for review.
6. In the Governance Console, review the Candidate and inspect how Evidence, Confirmed Record, Snapshot, and Audit update together.
7. To start over, use **Reset public demo**. The reset returns the store to `PUBLIC-DEMO-v1.0`; Reality outcomes return to zero.

Recommended screen size is desktop, but the complete path is available on mobile. The product is static and browser-local; state is scoped to the current browser and device.

Direct routes:

```text
/
/scenario
/studio
/loop
/feedback
/mirror
/life-threads
/vault
/console-demo
```

## Additional submission fields

### Try it out

<https://nice2-public-judge-demo-bonaviaedu-bona-via-edu.vercel.app/>

### Code repository

<https://github.com/BonaViaEdu/nice2-build-week>

### Demo video

`YOUTUBE_URL_REQUIRED`

Upload the final recording to YouTube as **Unlisted** or **Public**, confirm it is under three minutes, and replace the placeholder before submitting.

### Plugin / developer tool installation instructions

Not applicable. Nice2 is submitted as a consumer application and requires no plugin, API credential, or local installation for judging.

### Testing credentials

Not applicable. The Production demo is anonymously accessible.

### Feedback field

Paste this Codex Session ID exactly:

```text
019f82a9-64ca-7613-a300-477c30a68fa4
```

## Claims that must remain exact

- The public Studio uses a **validated deterministic replay**, not live generation.
- The public product is **browser-local** and has no private backend connection.
- The public demo contains approved public and synthetic material only.
- Nice2 can propose and organize; it cannot approve its own identity changes.
- No runtime model key, paid API call, OpenClaw call, external action, or canonical database write occurs in the public demo.
- The private runtime and private governance system are not included in this repository.
