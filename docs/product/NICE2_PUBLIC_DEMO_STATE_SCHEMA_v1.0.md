# Nice2 Public Demo State Schema v1.0

## Storage envelope

- Key: `nice2:public-client:v1`
- Version: `1`
- Scope: one browser profile and origin
- Restore behavior: valid versioned JSON restores; missing, malformed, or incompatible data falls back to a new initial fixture

## Root shape

```text
PublicDemoState
├── version
├── identityRoot
│   └── dossierLenses[25]
├── lifeThreads[]
├── projects[]
├── activeScenario
├── committedPlan | null
├── delegations[]
├── outcomes[]
├── evidenceObjects[]
├── candidateReviews[]
├── snapshot
├── auditEvents[]
└── demoMetadata
```

## Core objects

- `identityRoot`: one public identity root plus 25 lenses. Lens feedback is review state, not canonical truth.
- `lifeThreads`: role/context continuity with status, linked project IDs, tensions, evidence, and continuity actions.
- `projects`: bounded work with goal, human next action, delegable next action, commitments, delegations, and outcomes.
- `activeScenario`: editable time, energy, deadline, family, people, constraints, sacrifice boundary, and deterministic integrated output.
- `committedPlan`: frozen assumptions, human commitment, delegated tasks, expected result, and commit time.
- `delegations`: validated replay items with explicit permission, citations, review decision, `externalAction: false`, and `identityWriteback: false`.
- `outcomes`: reality status, observed result, cause, surprise, counterfactual, supported/weakened/unknown, next experiment, and identity disposition.
- `evidenceObjects`: Fact, Self-interpretation, Observed behavior, Hypothesis, or Counterevidence with source, links, review status, and disclosure scope.
- `candidateReviews`: pending/approved/edited/rejected/deferred review objects.
- `snapshot`: public counts and version; `effectiveAuthority` is typed as `0` and `canonicalWriteback` as `false`.
- `auditEvents`: append-only events within this ephemeral browser simulation.

## Cross-page transitions

| Action | Shared effects |
| --- | --- |
| update scenario | recompute a prevalidated deterministic variant and update recent activity |
| commit plan | create/update committed plan, queue its bounded task, update Project, Home attention, Loop sources, and Audit |
| progress replay | move one task through Studio stages and append Audit events |
| send to Loop | create an awaiting check-in linked to Project and Delegation |
| save outcome | update check-in and optionally create a review Candidate |
| review Candidate | update counts, Snapshot version, confirmed records, and Audit |
| review lens/thread | update the same state and append an Audit event |
| reset | replace the entire state with a fresh approved initial fixture |

## Invariants

1. One root; threads never own final judgment.
2. Every delegation belongs to a Project.
3. Every replay is deterministic and non-external.
4. Candidate approval affects only the public demo Snapshot.
5. Canonical writes, private API calls, credentials, and runtime authority are not representable operations.
