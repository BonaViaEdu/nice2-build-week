# Nice2 Final Correction — Preview Report

## Status

`NICE2_FINAL_CORRECTION_PREVIEW_READY`

## Source

- Worktree: isolated `AlinaConsole-agent-runtime-mvp` checkout
- Branch: `codex/nice2-stage0-private-operator`
- Deployment project: `nice2-public-judge-demo` (`prj_sdm6CWGaFTVZIIr7tukcQcPS4C1f`)
- Preview URL: `https://nice2-public-judge-demo-q8qux9qbg-bona-via-edu.vercel.app/`
- Preview deployment ID: `dpl_BvEZNZXnBGCzdZd6Depuu9rEYfpG`
- Deployed source commit: `55f7ea68ebfdf654cdc7dcdd84c4b9130c4b9427`
- Preview asset: `assets/index-DLOvXESZ.js`
- Final reporting HEAD: the final documentation commit that contains this report; the deployed application source remains the commit above.

## Product corrections

- Fixture time label: `Today` → `Baseline`.
- Visible preset: `Career path decision` → `High-leverage decision`; the internal legacy ID remains only for browser-state migration compatibility.
- Integrated Decision: short headline plus separate support line; explanation/evidence/uncertainty stay in `See why`.
- Scenario commit binds the correct bounded Studio task and is idempotent.
- Studio handoff binds exactly one Loop outcome and is idempotent.
- Loop save ends in a real completion state and cannot create duplicate effects.
- Deferred candidates remain actionable.
- Blank edited approvals are rejected in UI and reducer.
- Approved/edited candidates append the actual reviewed statement to Portrait Hall and advance the ephemeral Snapshot.
- Vault `Recently used` is exact to the current Scenario evidence IDs.
- Console Library is a grouped index plus selected detail split view.

## Files changed

- `apps/web/src/nice2/nice2PublicClientState.ts`
- `apps/web/src/nice2/publicClient/EvidenceBrowserPage.tsx`
- `apps/web/src/nice2/publicClient/EvidenceDetailPanel.tsx`
- `apps/web/src/nice2/publicClient/GovernanceConsolePage.tsx`
- `apps/web/src/nice2/publicClient/PublicClientFrame.tsx`
- `apps/web/src/nice2/publicClient/RealityLoopPage.tsx`
- `apps/web/src/nice2/publicClient/ScenarioBuilderPage.tsx`
- `apps/web/src/nice2/publicClient/StudioWorkbenchPage.tsx`
- `apps/web/src/nice2/publicClient/publicClient.css`
- `apps/web/tests/nice2PublicClientState.test.ts`
- `.gitignore` (Vercel linkage and environment files remain excluded)
- the five final correction reports and eight curated screenshots under `docs/`.

## State/schema changes

The browser-local demo state migrates from version 3 to version 4. Version 4 adds decision headline/support separation, actual confirmed-record fixtures, deferred-at causality and idempotent workflow transitions. It does not modify any canonical or private schema.

## Validation

- Deterministic tests: 35/35 PASS.
- Demo production build: PASS.
- E2E workflow: PASS.
- Responsive matrix: 60/60 without horizontal overflow.
- Accessibility DOM matrix: 20 route/viewport checks; one accessible-name issue found and fixed.
- Judge export: 131 files.
- Judge export SHA-256 is recorded in the final handoff outside the export itself to avoid a self-referential archive hash.
- Privacy scan: PASS, zero findings across 131 files.
- Canonical DB SHA-256 before final deployment: `910385aa13044594ca8d477ce5494bcc194883f440fd18863b29d6078d69766c`.
- Canonical DB bytes: `5951488`; mtime: `2026-07-19T04:21:09-0700`; schema hash remains the recorded `93242aa06b4ea39e680223fbe4e5661106dbef735448cac53e4335ee9920f8cc`.
- Canonical HEAD: `f033de914b43c7b5c39f507460d0cabb3c74026f`; only pre-existing untracked `data/promotion-validation-v05/` remains.

## Vercel and Production boundary

- Anonymous Preview access: PASS; all ten direct routes rendered without a login redirect.
- Preview route verification: 10/10 PASS.
- Preview desktop/mobile curated checks: 6/6 PASS with zero horizontal overflow.
- Browser console warnings/errors in the final Preview screenshot pass: 0.
- Vercel Live/Toolbar result: absent from Preview DOM and screenshots. Preview deployment used `VERCEL_PREVIEW_FEEDBACK_ENABLED=0` as both build and runtime environment configuration.
- Existing Production deployment: `dpl_7vjpjYt9d8Gyrs3Uv5fXXyDFxMxR`.
- Existing stable Production URL: `https://nice2-public-judge-demo-bonaviaedu-bona-via-edu.vercel.app/`.
- Production unchanged proof: Vercel still resolves all three Production aliases to `dpl_7vjpjYt9d8Gyrs3Uv5fXXyDFxMxR`; all three served the prior `assets/index-BXyI7Q7Y.js`, while the new Preview alone served `assets/index-DLOvXESZ.js`.
- No Preview will be promoted during this sprint. Production promotion still requires Alina's explicit approval after final Preview review.

## Deployment metadata note

The implementation commit was clean before Vercel linkage. Vercel CLI then added `.vercel` and `.env*` exclusion rules to `.gitignore`, so the Preview metadata reports `gitDirty: 1` even though the application source maps to the committed SHA above. The temporary downloaded `.env.local` OIDC token file was deleted after deployment; no credential entered the commit, export or deployed bundle. The exclusion-rule change and this final report are committed separately so the final worktree is clean.

## Alina review path

1. Open the new Preview at `/` and inspect the single next move.
2. Open `/scenario`, choose `High-leverage decision`, change a condition and commit.
3. Follow the bounded task to Studio, run the validated replay, approve and open Loop.
4. Save the reality check as a candidate, then open Console Study.
5. Defer, return, edit and approve; verify Portrait Hall.
6. Open Console Library on desktop and mobile; select at least one item in each governance group.
7. Return to the stable Production URL and verify it still shows the previously approved build.
