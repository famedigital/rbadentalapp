# Hospital Management

Multi-facility **Hospital Management** OS for RBA / Bhutan hospitals. **Dental is the pilot department** — not the product brand.

Clinical product surface: **`/suite`** (3D chart, schedule, patients, pharmacy, portal, admin).

**Stack:** React 19 · Vite 8 · Tailwind 4 · Zustand · React Router · TanStack Query · Supabase (Auth/DB/Storage) · R3F/Three · Vitest · Playwright

## Quick start

```bash
npm install
cp .env.example .env   # optional — without Supabase keys the app runs in demo mode
npm run dev
```

| Script | Purpose |
|--------|---------|
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck + production build |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright smoke |
| `npm run perf:budget` | Bundle size gate (post-build) |
| `npm run lint` | Oxlint |

## Routes

| Path | Purpose |
|------|---------|
| `/` | Landing |
| `/login` (+ optional `/:role/:dept`) | Auth / demo role presets |
| `/suite` | Clinical suite (requires session) |

Demo presets on `/login` open `/suite` with the matching workspace tab. Production Auth uses Supabase (memberships wiring in Wave 2).

## Documentation

| Doc | Contents |
|-----|----------|
| [docs/README.md](./docs/README.md) | Doc hub |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | App shape |
| [docs/SECURITY.md](./docs/SECURITY.md) | RLS, secrets, Storage, audit |
| [docs/modules/dental-pilot.md](./docs/modules/dental-pilot.md) | Dental pilot |
| [docs/modules/pharmacy.md](./docs/modules/pharmacy.md) | Pharmacy POS |

## Persistence rule

Clinical PHI: Supabase in production (Wave 3); demo uses in-memory `useDentalStore`. **Do not** persist clinical data to `localStorage`.
