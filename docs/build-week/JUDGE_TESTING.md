# Nice2 Judge Testing

## 60-second quick start

Requirements: Node.js 22+ and npm. No API key, model provider, OpenClaw or
private database is required.

```bash
npm --prefix apps/web ci
./scripts/run-nice2-public-demo.sh
```

Open <http://127.0.0.1:5190/mirror>.

## Judge path

1. `/mirror` — verify facts, self-interpretation, observed behavior and
   provisional hypotheses remain visibly separate.
2. `/life-threads` — verify eight Life Threads contribute context but display no
   independent final judgment.
3. `/scenario` — verify one integrated judgment, explicit assumptions,
   human-only actions, delegable work and conditional alternatives.
4. Select **Preview bounded delegation** — verify `/studio` labels the result as
   pre-generated and states that no worker was called.
5. `/loop` or `/feedback` — record a browser-local outcome and verify the
   learning remains provisional with no automatic writeback.
6. `/vault` — inspect evidence, Snapshot version, contradictions and authority
   dimensions.
7. `/console-demo` — inspect Source → Evidence → Candidate → Human Review →
   Confirmed Record → Snapshot → Nice2 Answer; try the ephemeral review and
   rollback previews; reset them.

## Required states

- Public mode label: `PUBLIC DEMO MODE`
- Scenario labels: `ASSUMPTION-DEPENDENT`, `NOT A GUARANTEED PREDICTION`,
  `NO AUTOMATIC IDENTITY WRITEBACK`
- Studio label: `PRE-GENERATED RESULT`
- Loop labels: `PROVISIONAL`, `NOT_A_CONFIRMED_IDENTITY_FACT`,
  `NO_AUTOMATIC_WRITEBACK`
- Console label: `PUBLIC SANITIZED DEMO · READ-ONLY / EPHEMERAL`

## Automated checks

```bash
cd apps/api && env PYTHONPATH=../..:. ../../.venv/bin/pytest -q
cd apps/web && node --test tests/*.test.ts
cd apps/web && npm run build:demo
python3 scripts/build_nice2_judge_export.py
python3 scripts/privacy_scan_nice2_export.py artifacts/build-week/NICE2_JUDGE_REPO_EXPORT_v1.0.zip
```

No test should create an OpenClaw inbox job or call a model provider.

## `/feedback` retrieval

In public demo mode, `/feedback` is an alias for the Loop and stores only in the
current browser session. Reload preserves the current session; closing the
session or using the page reset clears it.

In local founder mode, runtime-only feedback is available through:

```text
POST /api/nice2/reality-feedback
GET  /api/nice2/reality-feedback/{session_id}
```

Those endpoints use the separate Nice2 runtime database and never create a
canonical Candidate or ConfirmedRecord.

## Recorded validation

- Full backend suite: 104 passed.
- Frontend deterministic suite: 17 passed.
- Live and public production builds: passed.
- Public browser flow: seven routes returned 200; no console errors, no mobile
  overflow, no private absolute path and zero API requests.
- Clean extracted judge ZIP: offline install, tests, build and browser flow
  passed.
- No browser validation created a new inbox or outbox file.
