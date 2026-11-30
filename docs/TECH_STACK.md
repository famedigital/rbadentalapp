# Tech stack

| Layer | Choice |
|-------|--------|
| UI | React 19, Vite 8, Tailwind 4 |
| Routing | React Router 7 |
| State | Zustand (clinical in-memory; session UI persist) |
| Data | Supabase JS + TanStack Query |
| Validation | Zod |
| 3D (dental pilot) | Three.js + React Three Fiber + Drei |
| Tests | Vitest + Testing Library + Playwright |
| CI | GitHub Actions (lint, unit, build, bundle budget, e2e, Lighthouse warn) |
| Hosting | Vercel (planned) + Supabase |

## Scripts

See root `package.json`: `dev`, `build`, `test`, `test:e2e`, `perf:budget`, `lint`.

## Env

See `.env.example`. Browser may only receive **publishable** Supabase key. Service role stays server-side / CI secrets.
