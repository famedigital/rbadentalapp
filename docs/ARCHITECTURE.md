# Architecture — Hospital Management

## Product surface

Single clinical app: **`/suite`**.

| Route | Role |
|-------|------|
| `/` | Marketing / landing |
| `/login` | Auth 2A + demo presets |
| `/suite` | Clinical suite (auth required) |

Login maps session role → `useDentalStore.switchRole` (doctor / nurse / pharmacy / patient / superadmin) and opens the matching default tab.

## Tenancy (schema)

`organization` → `facility` → `department` → `department_care_teams`.

Patients are org-scoped. Encounters are facility + department scoped. Schema lives in `supabase/migrations/`. **Wave 2–3** wires memberships + clinical reads/writes; until then suite uses seed data in `useDentalStore`.

## Auth

- Demo: presets via `signInDemo` (local only).
- Live: Supabase email/password + Google; session hydrated in `App.tsx`.
- Client `RequireAuth` checks session presence. **Wave 2:** load role from `memberships`, never trust `user_metadata` alone.

## Data

| Layer | Responsibility |
|-------|----------------|
| `useDentalStore` | Clinical demo SoT (in-memory; no localStorage PHI) |
| `useSessionStore` | Theme + session context (UI persist OK) |
| `clinicalRepository` | Adapter toward Supabase |
| Supabase Postgres + Storage | Production SoT (Wave 3+) |
