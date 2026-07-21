# Nice2 Public Client E2E Report

Date: 2026-07-21

Environment: local public demo at `http://127.0.0.1:5191`
Runner: Chrome through Playwright, no network model/backend calls

## Result

PASS.

The complete required workflow passed:

1. Living Room opened from `/`.
2. Nice2 Build Week Project opened.
3. Scenario time and family conditions changed.
4. Integrated plan committed.
5. Bounded task delegated.
6. Validated replay progressed to Ready for review.
7. Result approved.
8. Result sent to Loop.
9. Reality outcome recorded.
10. Candidate disposition created.
11. Evidence Browser opened.
12. Candidate reviewed in Console Study.
13. Foyer counts, Snapshot, and Audit changed.
14. Demo reset.
15. Initial state restored exactly.

Refresh persistence, browser back/forward, all nine accepted routes, keyboard focus, reduced motion, and metadata also passed.

## Route results

`/`, `/mirror`, `/life-threads`, `/scenario`, `/studio`, `/loop`, `/feedback`, `/vault`, and `/console-demo` all returned HTTP 200 with the intended first heading.

## Isolation evidence

- API requests observed during E2E: `0`
- Console/page errors: `0`
- Private filesystem path leak: none
- OpenClaw/model/API-key use: none
- External actions: none
- Canonical/private writeback: none

## Automated tests

- Web deterministic tests: 22 passed, 0 failed.
- Public demo production build: passed.
- Private-mode production build: passed.
- Browser product flow: passed.

Runner: `scripts/test_nice2_public_client_browser.cjs`. The legacy build-week entrypoint delegates to this authoritative product-client flow.
