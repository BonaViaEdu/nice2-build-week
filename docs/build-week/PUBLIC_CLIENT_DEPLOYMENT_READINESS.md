# Public Client Deployment Readiness

## Current decision

Implementation and local verification are complete. Deployment is intentionally not performed in this sprint.

## Candidate entrypoints

- Root client: `/`
- Self: `/mirror`
- Life Threads: `/life-threads`
- Scenario Builder: `/scenario`
- Studio: `/studio`
- Reality Loop: `/loop` and `/feedback`
- Evidence Browser: `/vault`
- Sanitized Console: `/console-demo`

## Required deployment mode

Use the static public demo configuration with `NICE2_DEMO_MODE=1` / `VITE_NICE2_DEMO_MODE=1`. The browser client must not receive private backend URLs, private data, credentials, API keys, OpenClaw configuration, or canonical database files.

## Verified before authorization

- public and private production builds pass;
- 22 deterministic tests pass;
- complete browser E2E passes;
- responsive/accessibility matrix passes;
- metadata is public Nice2 metadata;
- browser flow emitted no API requests;
- privacy scan and canonical hash checks are recorded in final sprint evidence;
- exact isolated branch commit and clean worktree are required before deployment.

## Exact authorization gate

No deploy command may be run until Alina explicitly authorizes deployment of the exact reviewed commit to a named Vercel project and target. Authorization should state both:

```text
I authorize deploying commit <FULL_SHA> from branch <BRANCH>
to Vercel project <PROJECT> with target <preview|production>.
```

Without that sentence or equivalent explicit scope, the allowed state is local/readiness only. Merge and Devpost submission require separate authorization.
