# Acceptance criteria — Enterprise Hospital Management

Source: master plan requirements inventory. **All items must pass before production go-live.**

| # | Criterion | Status |
|---|-----------|--------|
| 1 | Separate dashboards/pages for doctor, nurse, pharmacy, patient, superadmin | Required |
| 2 | RBAC with RLS (never trust client role alone) | Required |
| 3 | Department depth in each role module; future depts stubbed | Required |
| 4 | Central org-scoped patients shared across roles | Required |
| 5 | Enterprise ops: audit, DR notes, observability hooks | Required |
| 6 | CI: lint, typecheck, unit, e2e, Lighthouse, security guards | Required |
| 7 | Multi-tenant orgs + ≥2 facilities in seed | Required |
| 8 | Auth: Google + email/password path; no demo role switcher | Required |
| 9 | Human design system locked; no AI-glass chrome | Required |
| 10 | Dental pilot enterprise 3D (teeth + face) with 2D fallback | Required |
| 11 | Dept-styled doctor/nurse login routes | Required |
| 12 | Lead doctor ↔ paired nurse care teams | Required |
| 13 | Facility patient transfers | Required |
| 14 | Multi-department referrals / encounters | Required |
| 15 | Clinical velocity OS (express log, templates, dual-device) | Required |
| 16 | `/` Hospital Management landing (Dental = pilot footnote only) | Required |
| 17 | Ultra-premium login, desktop + mobile, perf budgets | Required |
| 18 | Patient 360 (visits/why/Dx/Tx/Rx/risk/lifestyle) | Required |
| 19 | All docs/UI say Hospital Management; Dental = pilot | Required |
| 20 | Pharmacy POS (products, purchase, stock, dispense, reports) | Required |
| 21 | Patient profile photo + identity chrome | Required |
| 22 | Absolute performance budgets + CI gates | Required |
| 23 | **Security top priority — no PHI leak** | Required |

## Conflict rule

If speed and security conflict, **security wins**.
