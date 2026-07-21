# Nice2 Build Week Technical Architecture

## Product model

```text
Public Founder Baseline
        ↓
One Identity Root ──→ Many Life Threads
        ↓                    ↓ contributions only
Explicit scenario + assumptions + state + resources
        ↓
One Integrated Deliberation
        ↓
Human-only | Delegable-now | Minimal continuity | Defer
        ↓                         ↓
Human life                 Bounded Studio worker
        └────────── Reality outcome ──────────┘
                          ↓
              Provisional Feedback Preview
                          ↓
        No automatic Candidate or identity writeback
```

## Runtime separation

| Surface | Purpose | Data | Authority |
|---|---|---|---|
| 5173 Alina Console | Private governance control plane | Canonical private DB | Human review and governed mutation |
| 5190 live founder mode | Private Nice2 product and Studio | Canonical read-only + separate runtime DB | Policy-gated internal preparation |
| 5190 public demo mode | Judge-facing static product | Approved public baseline + synthetic fixtures | No private backend; no external action |
| `/console-demo` | Sanitized governance proof | Public/synthetic fixtures | Read-only, ephemeral simulation |

The 5190 application does not merge the 5173 database, permission system or
full administration interface. Public builds tree-shake to the static Nice2
experience and do not expose the local OpenClaw bridge.

## Trust boundaries

- User scenario and feedback text are untrusted UI input and render through
  React escaping.
- Public demo output is deterministic local data, never presented as live model
  generation.
- Live OpenClaw jobs contain only minimum-necessary confirmed context and a
  deterministic Policy Gate decision.
- Queue output must match job ID, input hash, output hash and permitted citation
  IDs; external-action or identity-writeback claims fail validation.
- Canonical SQLite opens in read-only mode. Reality feedback writes only to the
  separate Nice2 runtime database.
