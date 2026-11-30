# Hospital Management

Multi-facility **Hospital Management** OS for RBA / Bhutan hospitals. **Dental is the pilot department** — not the product brand.

Security-first · role dashboards · care teams · facility transfers · Patient 360 · pharmacy POS · enterprise 3D dental chart (pilot).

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

## Role portals

| Role | Route pattern |
|------|----------------|
| Doctor (dept-styled) | `/app/:org/:facility/doctor/:dept/...` |
| Paired nurse | `/app/:org/:facility/nurse/:dept/...` |
| Pharmacy POS | `/app/:org/:facility/pharmacy/...` |
| Patient | `/app/:org/:facility/patient/...` |
| Super admin | `/platform/superadmin/...` |

Demo login presets live on `/login` when Supabase env is missing (`VITE_FORCE_DEMO` or empty keys). **No in-app role switcher.**

## Documentation

| Doc | Contents |
|-----|----------|
| [docs/README.md](./docs/README.md) | Doc hub |
| [docs/ACCEPTANCE_CRITERIA.md](./docs/ACCEPTANCE_CRITERIA.md) | Program acceptance checklist |
| [docs/SECURITY.md](./docs/SECURITY.md) | RLS, secrets, Storage, audit |
| [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) | Human UI tokens — anti AI-slop |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Tenancy, routers, stores |
| [docs/modules/dental-pilot.md](./docs/modules/dental-pilot.md) | Dental pilot module |
| [docs/modules/pharmacy.md](./docs/modules/pharmacy.md) | Pharmacy POS |
| [docs/ENTERPRISE_HOSPITAL_MANAGEMENT_PLAN.md](./docs/ENTERPRISE_HOSPITAL_MANAGEMENT_PLAN.md) | Master plan |

## Persistence rule

Clinical PHI lives in **Supabase** (or in-memory demo store). **Do not** persist clinical data to `localStorage`. Session UI prefs only.
