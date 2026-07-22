# Nice2

**One you. Many lives.**

Nice2 is a browser-based decision client for moments when several parts of one life compete for attention at once. It keeps a single identity root, integrates the trade-offs across life threads, reserves the final judgment for the person, and delegates only bounded work that does not require that judgment.

This repository is the sanitized public demo prepared for OpenAI Build Week in the **Apps for Your Life** category. It contains approved public founder material and synthetic fixtures only.

- **Live product:** <https://nice2-public-judge-demo-bonaviaedu-bona-via-edu.vercel.app/>
- **Public workflow:** Home → Decide → Delegate → Reflect → Evidence → Human Review
- **Deployed source commit:** `4973114f7c579502f99fd833a8d4a5ee0e73239a`
- **Accounts or credentials:** none required

## Build Week provenance

Nice2 and its Alina Console governance control plane were both conceived on July 15, 2026, after the OpenAI Build Week submission period had opened. All ideation, naming, interviews, product architecture, identity-governance design, interface design, implementation, testing, privacy review, public-repository preparation, deployment, and submission work for both Nice2 and Alina Console happened during OpenAI Build Week. There was no pre-existing Nice2 product, Alina Console product, or Nice2/Alina Console codebase before July 15.

Nice2 itself—including the Identity Root and Life Threads model, Residence client, integrated decision flow, bounded delegation, Reality Feedback Loop, evidence governance, Alina Console review and audit workflows, public repository, and deployed demo—was created during the hackathon.

The public repository uses a sanitized single-commit history to avoid exposing private material, so the public commit does not represent the full development chronology. Build-period provenance is supported by the verified Codex /feedback session, dated internal commits, and Vercel Preview/Production deployment history.

## The problem

Most productivity tools split a person into separate projects and optimize each one independently. Real decisions do not behave that way. A career move can affect health, family, identity, finances, and creative work at the same time. The hard part is not generating more options; it is deciding what should win, what must not be sacrificed, and what can safely continue without you.

Nice2 is designed around a different architecture:

```text
One Identity Root
Many Life Threads
One Integrated Deliberation
Many Bounded Executors
One Reality Feedback Loop
```

Life Threads contribute context, but they do not make separate final decisions. Nice2 produces one integrated judgment, separates human-only commitments from delegable work, and brings outcomes back as evidence rather than silently rewriting identity.

## What the demo shows

The public client is a stateful residence rather than a static product tour:

- **Home / Living Room** surfaces one next move from the current whole-life state.
- **Decide / Study** lets you adjust decision conditions, compare one integrated recommendation, and commit a plan.
- **Delegate / Workshop** turns only bounded plan steps into tasks. The public demo uses a clearly labeled validated deterministic replay, not live model generation or an external worker.
- **Reflect / Journal Room** records what happened, what changed, and what surprised you.
- **Self / Mirror Room** shows the identity baseline and six core lenses, with the full 25-lens dossier available on demand.
- **Life Threads** keeps multiple life areas connected to one identity root without letting them decide independently.
- **Evidence / Library** lets you inspect sources, evidence, contradictions, and reality outcomes.
- **Governance Console** demonstrates the chain from Source → Evidence → Candidate → Human Review → Confirmed Record → Snapshot → Nice2 Answer.

The Scenario → Studio → Loop flow shares one browser-local state. Committing a plan updates Home, Studio, Loop, and the audit trail. Reviewing a candidate updates the demo snapshot and preserves the evidence lineage. Reset restores the original public baseline.

## Run locally

Requirements:

- Node.js 22 or later
- npm 10 or later

Install and start the public demo:

```bash
npm --prefix apps/web ci
./scripts/run-nice2-public-demo.sh
```

Open <http://127.0.0.1:5190/>. The script explicitly enables public demo mode and removes model API environment variables from the process.

Build the static production bundle:

```bash
npm --prefix apps/web run build:demo
```

Run the deterministic test suite:

```bash
node --test apps/web/tests/*.test.ts
```

## Judge path

No setup is required for the hosted version. A complete review takes about five minutes:

1. On **Home**, open the current next move.
2. In **Decide**, adjust a condition and commit the plan.
3. In **Delegate**, run the validated replay and review the bounded artifact.
4. In **Reflect**, save an outcome or send an evidence-backed candidate for review.
5. In the **Governance Console**, approve, edit, reject, or defer the candidate and inspect the resulting evidence, record, snapshot, and audit chain.
6. Use **Reset public demo** to return to `PUBLIC-DEMO-v1.0`.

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

`/feedback` is a direct route to the Reality Feedback experience. All routes support direct refresh through the static deployment rewrite.

## How Codex was used

Codex acted as the repository-level engineering environment for the final sprint. It was used to:

- inspect and refactor earlier Nice2 and Alina Console iterations created during the same Build Week;
- implement and refactor the React/TypeScript public client;
- connect shared browser-local workflows across rooms;
- add state migration, corruption recovery, reset, deep links, and deterministic fixtures;
- write tests and run desktop, mobile, accessibility, privacy, and production-build checks;
- prepare the sanitized judge export and deployment evidence.

Codex did not make product-authority decisions. The founder chose the product architecture, public story, decision boundaries, interaction priorities, and the distinction between understanding and authority.

## How GPT-5.6 was used

GPT-5.6 supported the reasoning-intensive parts of implementation: translating the product decisions into state transitions, checking cross-room workflow consistency, simplifying the integrated decision presentation, and reviewing edge cases in evidence lineage and human approval.

The public application does not call GPT-5.6 at runtime. It has no model key, live model endpoint, autonomous executor, or external-action authority. Its replay and fixtures are deterministic so judges can reproduce the same state transitions without credentials or paid API calls.

## Technical design

- React 19, TypeScript, Vite, and Lucide icons
- one versioned `localStorage` public demo store shared by all routes
- reducer-owned transitions for plans, bounded tasks, outcomes, evidence, candidates, confirmed records, snapshots, audit events, toast, undo, reset, and recovery
- static deployment on Vercel with SPA route rewrites
- deterministic Node test suite and browser checks
- sanitized export allowlist plus privacy scanning before publication

The client intentionally has no public backend. That makes this demo reproducible and prevents it from reaching private runtime services, canonical databases, personal records, or OpenClaw.

## Understanding is not authority

Nice2 can organize evidence, surface contradictions, propose a candidate interpretation, and prepare bounded work. It cannot approve its own identity changes, silently promote candidates into confirmed records, or perform external actions. In this demo:

- effective runtime authority remains zero;
- identity writeback is disabled until human review;
- candidates retain their evidence references;
- contradictions and history remain inspectable;
- rollback is represented in the governance flow;
- no credentials, approval tokens, database passwords, or private founder data are present.

## Public-demo limitations

This is a static, browser-local demonstration of the final product model, not a production account system. State is local to one browser and device. The bounded delegation is a validated deterministic replay, not a live OpenClaw or model call. Multi-user synchronization, authentication, cloud persistence, private founder data, and real external actions are deliberately out of scope.

## Documentation

- [`docs/build-week/TECHNICAL_ARCHITECTURE.md`](docs/build-week/TECHNICAL_ARCHITECTURE.md)
- [`docs/build-week/CODEX_AND_GPT56.md`](docs/build-week/CODEX_AND_GPT56.md)
- [`docs/build-week/JUDGE_TESTING.md`](docs/build-week/JUDGE_TESTING.md)
- [`docs/build-week/PRIVACY_AND_REPO_EXPORT_REPORT.md`](docs/build-week/PRIVACY_AND_REPO_EXPORT_REPORT.md)
- [`docs/product/NICE2_PUBLIC_CLIENT_PRODUCT_MODEL_v1.0.md`](docs/product/NICE2_PUBLIC_CLIENT_PRODUCT_MODEL_v1.0.md)

## License

The sanitized public demo is released under the [MIT License](LICENSE).
