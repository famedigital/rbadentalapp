# Hospital Management — documentation hub

Product: **Hospital Management** for RBA / Bhutan multi-facility hospitals.  
**Dental = pilot department only.**  
**Clinical UI = `/suite` only** (parallel `/app` role trees removed).

## Doc map

| Doc | What it covers |
|-----|----------------|
| [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) | Program acceptance checklist |
| [SECURITY.md](./SECURITY.md) | RLS, secrets, Storage, audit, pen-test |
| [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | UI tokens |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Tenancy, RBAC, routing, stores |
| [TECH_STACK.md](./TECH_STACK.md) | Libraries and CI |
| [DATA_MODEL.md](./DATA_MODEL.md) | Org → facility → dept → patients |
| [MODULES.md](./MODULES.md) | Suite modules |
| [FLOWS.md](./FLOWS.md) | Clinical / pharmacy flows |
| [modules/dental-pilot.md](./modules/dental-pilot.md) | Dental pilot |
| [modules/pharmacy.md](./modules/pharmacy.md) | Pharmacy POS |
| [PREMIUM_UI_REDESIGN_PLAN.md](./PREMIUM_UI_REDESIGN_PLAN.md) | Light confident suite UI (plan — not started) |

## Mental model

```text
Landing / Login
        ↓
/suite (RequireAuth) → MobileShell + role tabs
        ↓
useSessionStore (auth/session UI) + useDentalStore (clinical demo)
        ↓
Wave 3+: clinicalRepository → Supabase SoT + RLS
```

## Source layout

```text
src/
  App.tsx                 # /, /login, /suite
  pages/LandingPage.tsx
  pages/auth/LoginPage.tsx
  pages/SuitePage.tsx     # Antigravity clinical shell
  components/             # dashboard, dental3d, pharmacy, patients, …
  components/hm/RequireAuth.tsx
  store/useDentalStore.ts # Clinical in-memory (demo)
  store/useSessionStore.ts
  lib/supabase.ts
  lib/suiteEntry.ts       # role → suite tab mapping
supabase/migrations/      # Tenancy + RLS (Wave 2–3 wiring)
```
