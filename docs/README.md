# Hospital Management — documentation hub

Product: **Hospital Management** for RBA / Bhutan multi-facility hospitals.  
**Dental = pilot department only.**

## Doc map

| Doc | What it covers |
|-----|----------------|
| [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) | Full program acceptance checklist |
| [SECURITY.md](./SECURITY.md) | RLS, secrets, Storage, audit, pen-test |
| [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | Expert human UI tokens |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Tenancy, RBAC, routing, stores |
| [TECH_STACK.md](./TECH_STACK.md) | Libraries and CI scripts |
| [DATA_MODEL.md](./DATA_MODEL.md) | Org → facility → dept → patients |
| [MODULES.md](./MODULES.md) | Role modules + pluggable depts |
| [FLOWS.md](./FLOWS.md) | Clinical / pharmacy / transfer flows |
| [modules/dental-pilot.md](./modules/dental-pilot.md) | Dental pilot (3D chart, care teams) |
| [modules/pharmacy.md](./modules/pharmacy.md) | Pharmacy POS |
| [ENTERPRISE_HOSPITAL_MANAGEMENT_PLAN.md](./ENTERPRISE_HOSPITAL_MANAGEMENT_PLAN.md) | Master plan |

## Mental model

```text
Landing / Login (Auth 2A)
        ↓
Role shell (doctor | nurse | pharmacy | patient | admin)
        ↓
useSessionStore (UI + role context) + useHospitalStore (clinical, memory/demo)
        ↓
Supabase SoT (prod) · RLS · private Storage
```

## Source layout (target)

```text
src/
  App.tsx                 # React Router role trees
  pages/                  # landing, auth, doctor, nurse, pharmacy, patient, admin
  components/hm/          # AppShell, IdentityStrip, RequireAuth
  modules/dental/         # Dental pilot 3D chart
  store/useHospitalStore  # Clinical demo SoT (no localStorage PHI)
  store/useSessionStore   # Theme + session UI
  lib/supabase.ts         # Publishable client only
supabase/migrations/      # Tenancy + RLS + seed
```
