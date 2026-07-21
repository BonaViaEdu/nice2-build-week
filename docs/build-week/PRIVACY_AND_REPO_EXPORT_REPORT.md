# Privacy and Repository Export Report

Scope: generated sanitized judge ZIP only. The private worktree is not a public
artifact.

The scanner fails closed on:

- `.env` files and database files;
- private Closing Package, backup and transcript filenames;
- personal absolute paths;
- private-key blocks and OpenAI-style secret keys;
- assigned API keys, approval tokens, database passwords or subscription auth;
- unexpected files larger than five megabytes.

Command:

```bash
python3 scripts/privacy_scan_nice2_export.py artifacts/build-week/NICE2_JUDGE_REPO_EXPORT_v1.0.zip
```

Final result:

```json
{
  "status": "PASS",
  "scanned_files": 114,
  "findings": []
}
```

The project-declared Python dependencies and npm dependency graph reported no
known vulnerabilities. The local virtual environment's installer tool itself
is older and was reported separately by `pip-audit`; it is not an application
runtime dependency and is not present in the judge export.
