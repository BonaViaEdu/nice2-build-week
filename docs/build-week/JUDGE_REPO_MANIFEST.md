# Sanitized Judge Repository Manifest

The judge export is generated deterministically by:

```bash
python3 scripts/build_nice2_judge_export.py
```

It contains only the static Nice2 app source, the browser-local product client,
approved Public Founder Baseline, synthetic fixtures, frontend tests, setup
scripts, before/after screenshots, architecture and judge-testing documentation,
and Vercel static configuration.

It deliberately excludes all environment files, private databases, runtime
queues, private Baseline and Closing Packages, transcripts, backups, personal
absolute paths, credentials, approval secrets, OpenClaw state and private logs.

The generated export includes `JUDGE_REPO_MANIFEST.json` with per-file size and
SHA-256. The final technical report records the artifact path and whole-archive
SHA-256 after validation.
