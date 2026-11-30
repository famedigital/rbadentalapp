# Data model

## Core entities

- **organizations**, **facilities**, **departments**, **department_care_teams**
- **memberships** (RBAC)
- **patients** (org-central; `avatar_path` → private Storage)
- **encounters**, **department_referrals**, **patient_transfers**
- **clinical_events** / timeline (Dx, Tx, Rx, visit)
- **pharmacy**: products, batches (FEFO), purchase_orders/GRN, prescriptions/dispense
- **audit_log**

SQL lives in `supabase/migrations/`. Demo seed mirrors this in `src/data/demoHospital.ts`.

## Patient 360 fields

Visits · when · why · Dx · Tx · Rx · risk score (decision support) · lifestyle · photo identity · allergies · readiness class.
