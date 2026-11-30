# Architecture — Hospital Management

## Tenancy

`organization` → `facility` → `department` → `department_care_teams` (lead doctor ↔ paired nurse).

Patients are **org-scoped** (central). Encounters are facility + department scoped. Facility transfers move `current_facility_id` with an audited transfer record. Inter-dept care uses referrals + new encounters.

## Auth & RBAC

- Auth 2A: Google + email/password (Supabase Auth).
- Memberships bind `user_id` → org/facility/role/primary department.
- Client never trusted for authorization — **Postgres RLS** enforces reads/writes.
- Demo mode: login presets only when env missing; **no** in-app role switcher.

## Front-end

- React Router trees per role under `/app/:org/:facility/...` and `/platform/superadmin`.
- Dept-styled doctor/nurse shells (`--hm-dept-accent`).
- Device modes: door / chair / desk (session UI).
- Clinical velocity chrome: express log templates, offline banner, referral/Rx alerts.

## Data

| Layer | Responsibility |
|-------|----------------|
| Supabase Postgres + Storage | Production SoT + private patient photos |
| `useHospitalStore` | Demo/in-memory clinical (never persisted) |
| `useSessionStore` | Theme + session context (UI persist OK) |
| React Query | Server cache when Supabase live |

## Security conflict rule

If speed and security conflict, **security wins** (e.g. no offline controlled dispense).
