# Vercel Deployment Runbook — Authorization Required

This document prepares deployment; it does not authorize or perform it.

## Pre-authorization checks

```bash
npm --prefix apps/web ci
npm --prefix apps/web run build:demo
python3 scripts/build_nice2_judge_export.py
python3 scripts/privacy_scan_nice2_export.py artifacts/build-week/NICE2_JUDGE_REPO_EXPORT_v1.0.zip
```

Confirm the privacy result is `PASS`, the static routes work in a clean
directory, and no environment variable other than the build-time demo flags is
needed.

## Prepared Vercel settings

- Framework: Vite
- Build command: defined in `vercel.json`
- Output directory: `apps/web/dist`
- Required secrets: none
- Required environment variables: none when using `build:demo`
- SPA routes: `/mirror`, `/life-threads`, `/scenario`, `/studio`, `/loop`,
  `/feedback`, `/vault`, `/console-demo`

## Manual action after explicit authorization

1. Create/import the sanitized judge repository only.
2. Confirm Vercel is building the sanitized repository, not the private
   worktree.
3. Preview-deploy and repeat `docs/build-week/JUDGE_TESTING.md`.
4. Promote only after Alina separately authorizes production deployment.

The private 5173 Console, canonical DB, runtime DB and OpenClaw directories must
never be added as Vercel environment variables, files or functions.
