# Public Demo Environment Matrix

| Mode | Launch/build | Canonical DB | Runtime DB | OpenClaw | API key | Result source |
|---|---|---|---|---|---|---|
| Public local demo | `./scripts/run-nice2-public-demo.sh` | No | Browser session only | No | No | Labeled deterministic fixtures |
| Public static build | `npm --prefix apps/web run build:demo` | No | No server storage | No | No | Labeled deterministic fixtures |
| Vercel candidate | `vercel.json` build | No | No | No | No | Labeled deterministic fixtures |
| Local founder | `./scripts/run-nice2-private-operator.sh` | Read-only | Separate Nice2 runtime | Local bounded queue | No paid fallback | Local queue result |

`NICE2_DEMO_MODE=1` maps to `VITE_NICE2_DEMO_MODE=1` in the public launch
script. In public mode, Studio never attempts to reach `/api` and never implies
that a fixture was generated live.
