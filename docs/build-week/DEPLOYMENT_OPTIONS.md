# Public Demo Deployment Options

Decision: `STATIC_DEPLOY_READY` once the final build, privacy scan and
clean-directory quick start pass.

## Recommended: Vercel static SPA

- Build: `npm --prefix apps/web ci && npm --prefix apps/web run build:demo`
- Output: `apps/web/dist`
- Rewrites: every product route returns `index.html`
- Data: bundled approved public baseline and synthetic fixtures
- Secrets: none
- Backend: none
- OpenClaw: never exposed

This is the fastest and smallest judge-safe path. A serverless adapter is not
needed for the prepared demo flow and would add avoidable privacy and failure
surface.

## Local founder mode

Local founder mode is intentionally not deployable. It depends on the private
read-only canonical path, separate runtime DB and localhost-only OpenClaw queue.

No deployment was performed in this sprint.
