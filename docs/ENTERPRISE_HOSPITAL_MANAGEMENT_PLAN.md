# Enterprise Hospital Management — complete master plan

Saved in-repo copy of the approved program plan (DentalApp workspace).  
Cursor plan source: `enterprise_multi-tenant_dental_500bc323.plan.md`

**Product:** Hospital Management for RBA / Bhutan  
**Pilot clinical module:** Dental only (more departments later)  
**Stack:** Supabase (`raplgucllkarnkhgyofj`) + Vercel + GitHub `rbadentalapp`

---

## Requirements inventory (acceptance checklist)

| # | Requirement | Coverage |
|---|-------------|---------|
| 1 | Separate dashboards/pages: pharmacy, patient, nurse, superadmin (+ doctor) | Role dashboards + routing |
| 2 | RBAC | Roles + memberships + RLS |
| 3 | More depts built into each module | Dept matrix + pluggable modules |
| 4 | Central patients DB everyone accesses | Org-scoped patients |
| 5 | Enterprise grade + fill gaps | Full spine + ops + safety |
| 6 | CI/CD testing | Actions, Vitest, Playwright, Lighthouse |
| 7 | Multi-tenant (RBA sites beyond Thimphu; MoH later) | Org → facilities |
| 8 | Scope 1B + Auth 2A | Locked decisions |
| 9 | UI/UX from scratch, human/Figma expert, not AI | Design section |
| 10 | Enterprise 3D face + teeth | Dental pilot 3D module |
| 11 | Dept-style login per doctor | `/login/doctor/:deptSlug` |
| 12 | Each main doc has own nurse | `department_care_teams` |
| 13 | Facility patient transfer | `patient_transfers` |
| 14 | Patient visits multiple departments | `department_referrals` + encounters |
| 15 | Faster than paper; mobile+desktop; world-class features | Velocity OS + dual-device + parity |
| 16 | Landing/homepage simple premium + login | `/` Hospital Management |
| 17 | Ultra-premium login desktop+mobile; zero latency | Login + perf budgets |
| 18 | Complete patient history (visits/why/Dx/Tx/Rx/risk/lifestyle) | Patient 360 |
| 19 | Homepage/docs: Hospital Management; Dental = pilot only | Framing everywhere |
| 20 | Pharmacy full upgrade like POS | Pharmacy POS section |
| 21 | Patient profile photo + details for recognition | Patient identity |
| 22 | Absolute performance / zero latency | Perf section + CI gates |
| 23 | **Security top priority — no data leaked/hacked** | Security section (non-negotiable) |

---

## North-star

**Hospital Management** OS for RBA / Bhutan hospitals that is **faster than paper** — and **never leaks patient data**.

- **Security is top priority** — PHI/PII must not leak, cross-tenant scrape, or expose via weak auth/RLS/secrets
- Paperless by default; print only stickers/legal handouts
- Mobile + desktop together (door / nurse tablet / doctor desk / pharmacy counter)
- Absolute **zero perceived latency**
- **Dental = pilot department only**; more hospital departments later — **never** brand the whole product as “dental software”

**Conflict rule:** If speed and security conflict, **security wins**.

---

## Product framing (all docs, UI, CI, stakeholders)

| Say | Don’t say |
|-----|-----------|
| Hospital Management platform | Dental app / Dental OS as the product |
| Dental = **pilot** | Dental is the whole forever product |
| Pluggable department modules | Hard-coded dentistry-only architecture |

On implementation: rewrite [README.md](../README.md) and [docs/](./); add `docs/modules/dental-pilot.md` + `docs/modules/pharmacy.md`.

---

## Decisions locked

- **Stack:** Supabase project DentalAPP (`raplgucllkarnkhgyofj`) + Vercel + GitHub `rbadentalapp`
- **Auth 2A:** Google + email/password; patients linked to `patient_id`; **no** demo role switcher
- **Scope 1B:** Full program (not foundation-only MVP), sequenced workstreams
- **Tenancy:** Multi-facility org (Thimphu + regional RBA); MoH orgs later
- **RBAC + care teams:** Lead doctor ↔ paired nurse per dept/facility
- **Separate role dashboards + dept-styled logins**
- **Central patients + Patient 360 + profile photos**
- **Referrals + facility transfers**
- **Pharmacy POS-grade**
- **Human expert UI** (Magic Patterns + ui-ux-kit); trash current AI-glass UI
- **Enterprise 3D** in Dental pilot only
- **Perf budgets enforced in CI**
- **Security first:** RLS, least privilege, secret hygiene, encrypted transit, audited access — **no PHI leak**

---

## Security (TOP PRIORITY — non-negotiable)

**Goal:** No patient or hospital data leaked, scraped across tenants, or taken via common web attacks. Defense in depth; assume the client is hostile.

### Threats we design against

| Threat | Mitigation |
|--------|------------|
| Cross-org / cross-facility data read | Postgres **RLS on every table**; membership-scoped policies; automated RLS tests |
| Privilege escalation | Role checks in RLS + server RPCs; never trust client `role` alone |
| Stolen publishable key abuse | Publishable key is public — **RLS is the wall**; Auth required for PHI |
| Secret key / DB password in repo or frontend | **Never** ship `service_role` / DB URL to browser; Vercel env only |
| XSS / token theft | CSP headers; Supabase Auth sessions; no long-term PHI in `localStorage` |
| IDOR (guess patient UUID) | RLS; CID search scoped to org membership |
| Storage bucket scrape | Private buckets; signed short-TTL URLs; Storage RLS |
| SQL injection | Parameterized client / RPC only |
| Session hijack | Token refresh rotation; secure logout |
| Insider misuse | `audit_events` on sensitive access + all writes; break-glass logged |
| Backup / export leak | Admin-only exports; audited |
| Supply chain | Lockfiles; npm audit in CI |
| Chat/docs credential leak | Rotate keys that appeared in notes; never commit credentials |

### Hard rules

1. RLS enabled + forced on all PHI tables  
2. Least privilege — facility-scoped writes  
3. No `service_role` in SPA  
4. No PHI in URL query strings  
5. Private Storage + signed URLs for avatars/photos  
6. Auth required for `/app` and `/platform`  
7. Security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy)  
8. Input validation (Zod) on every write  
9. Controlled dispense online-authoritative + audited  
10. Secrets rotation playbook; production ≠ chat notes  
11. Pre-go-live OWASP-style checklist (IDOR, RLS bypass, Storage, XSS)  
12. Security review on PRs touching auth, RLS, Storage, pharmacy  

### Perf vs security

Optimistic UI for safe fields only. **Never** optimistic-finalize controlled dispense or transfer accept without server ACK. Local cache: short TTL, membership-bound; scrub CID/clinical text from Sentry.

---

## Architecture

```mermaid
flowchart TB
  platform[HospitalManagement_Platform]
  org[Organization]
  facA[Facility_A]
  facB[Facility_B]
  dept[Department]
  team[CareTeam_DocPlusNurse]
  pat[CentralPatient]
  enc[Encounter]
  dref[DeptReferral]
  xfer[FacilityTransfer]
  pharm[PharmacyPOS]
  modDental[Module_DentalPilot]
  modFuture[Module_FutureDepts]

  platform --> org
  org --> facA
  org --> facB
  org --> pat
  facA --> dept
  dept --> team
  facA --> pharm
  pat --> enc
  enc --> dref
  pat --> xfer
  dept --> modDental
  dept --> modFuture
```

| Layer | Purpose |
|-------|---------|
| Platform | Superadmin, org onboarding |
| Organization | Tenant; central patients (CID unique per org) |
| Facility | Site ops, stock, chairs, QR |
| Department | Specialty; login skin; module pack |
| Care team | Lead doctor + paired nurse (RBA) |
| Encounter | One facility + one dept unit of work |
| Referral / Transfer | Multi-dept & multi-site without duplicating patient |

**v1 enabled clinical module:** Dental (Endo, OMFS, Ortho, Prostho, Perio, Pedo, Restorative, Radiology, Readiness, …).  
**v1 hospital services:** Pharmacy POS, portal, transfers.  
**Stubbed for later:** Medicine, Surgery, Emergency, Lab, etc. (disabled catalog rows).

---

## Separate dashboards and pages (per role)

React Router. Kill tab-only `activeTab` as sole nav. **Each role has its own dashboard + page tree**.

```text
/                                # Hospital Management landing
/login …                         # ultra-premium role/dept login
/app/:org/:facility/doctor/:deptSlug/dashboard
/app/.../doctor/:deptSlug/schedule|patients|chart|encounter|refer|transfer|plans
/app/.../nurse/:deptSlug/dashboard
/app/.../nurse/:deptSlug/check-in|intake|photos|handoff|calls
/app/.../pharmacy/dashboard|products|purchase|stock|dispense|reports
/app/.../patient/dashboard|history|appointments|lifestyle|transfers
/platform/superadmin/dashboard|orgs|facilities|teams|modules|templates|kpis|audit
```

| Role | Landing dashboard focus | Key pages |
|------|-------------------------|-----------|
| **Doctor** | Dept command center + photo queue + alerts | Encounter, 3D chart (dental), Patient 360, express log, plans, refer/transfer |
| **Nurse** | Paired-doctor live board (default) | Check-in, photo capture, lifestyle/symptoms, handoff, call desk |
| **Pharmacy** | POS ops dashboard | Products, purchase/GRN, stock, dispense, reports |
| **Patient** | My portal home | History, appts, instructions, transfer status, lifestyle |
| **Superadmin** | Platform KPIs | Orgs, facilities, care-team pairing, enable modules, templates, audit |

Device modes: `door` | `chair` | `desk` alter density only.

---

## RBAC + doctor–nurse pairing

Roles: `platform_superadmin`, `org_admin`, `doctor`, `nurse`, `pharmacy`, `patient`.

**`department_care_teams`:** `facility_id` + `department_id` + `lead_doctor_user_id` + `paired_nurse_user_id`.

- Doctor login → dept skin + “Assisting: {nurse}”
- Nurse login → same dept skin + queue scoped to lead doctor
- RLS on every table; frontend guards mirror roles

**Dept-styled login**

```text
/login
/login/doctor/:deptSlug
/login/nurse/:deptSlug
/login/pharmacy
/login/patient
/login/platform
```

Auth: Google + email/password (2A). Remove demo role `<select>`.

---

## Department depth matrix

| Module | Dental pilot dept depth (v1) | Later depts |
|--------|------------------------------|-------------|
| Doctor | Full write tools per dental sub-specialty + 3D | Swap module pack |
| Nurse | Dept checklists, triage, paired queue | New checklist packs |
| Pharmacy | Dept-tagged Rx queues + hospital POS | Same POS serves all |
| Patient | Dept protocols / post-op education | Per-dept education packs |
| Superadmin | Enable dental sub-depts + care teams | Enable new hospital depts |

---

## Central patients + identity + Patient 360

**One patient row per org (CID).** All roles access via RBAC. Never duplicate on transfer/referral.

### Profile photo + recognition chrome

- Avatar in Supabase Storage; **photo-first queues**
- Always show: photo, name, rank, CID/service no., age/sex, category, unit, allergies, readiness (if military)
- Call desk / Done&Next: full photo confirm

### Patient 360

| Question | Answered by |
|----------|-------------|
| How many visits? | Encounter counts (+ by facility/dept) |
| When? | Timeline dates |
| Why? | Chief complaint / referral / transfer reason |
| Symptoms / diseases? | Symptoms + diagnoses + systemic + tooth logs |
| Treatments? | Procedures, specialty records, plan items |
| Medications? | Rx + dispense history |
| Future complications? | Rule-based risk panel (decision support) |
| Lifestyle? | Tobacco/doma, diet, OH, alcohol, occupational, etc. |

### Multi-dept + facility transfer

- `department_referrals` → accept → linked encounter
- `patient_transfers` → send/accept; update `current_facility_id`; handoff checklist
- Cross-org (RBA→MoH): schema hook only in v1

---

## Clinical velocity (faster than paper)

1. Encounter home  
2. Express Log ≤2 taps  
3. Templates + order sets  
4. Done & next (prefetch)  
5. CID/QR/barcode pull  
6. Realtime nurse↔doctor  
7. Offline outbox (safe writes)  
8. Digital consents + e-sign  
9. Treatment plans, recalls, lab cases  
10. Telegram/SMS reminders  
11. Mass readiness Class 1–4 (dental pilot)  
12. Voice-to-text where available  

---

## Dual-device model

| Device | Job |
|--------|-----|
| Phone / door | QR check-in, CID scan, profile photo |
| Nurse tablet | Board, intake, handoff |
| Doctor desk/tablet | Chart, express log, Rx, refer/transfer |
| Pharmacy counter | POS scan/dispense/stock/purchase |
| Patient phone | Portal |

---

## Absolute performance / zero latency

| Budget | Target |
|--------|--------|
| Landing LCP | ≤ 1.5s |
| Login interactive (cached) | ≤ 1.0s |
| App shell usable | ≤ 1.5s |
| INP (queue/log/tooth) | ≤ 100ms |
| Optimistic save paint | ≤ 50ms |
| Board cached paint | ≤ 200ms |
| Search suggestions | ≤ 150ms |
| 3D first load / keep-alive | ≤ 2.5s / ≤ 100ms show |
| 3D FPS | ≥ 30 or 2D fallback |
| Hot API p95 | ≤ 200ms |

Rules: route split (no Three.js on `/` or `/login`); keep dental chart mounted; virtualize lists; avatar thumbs; IndexedDB hot cache; lean realtime; indexes + Patient 360 RPC; kill persist-all Zustand clinical blob; CI Lighthouse + bundle guard.

---

## Landing + ultra-premium login

- `/` — Hospital Management brand; dental only as *pilot* footnote; simple premium hero; Sign in
- `/login/*` — human expert, desktop + mobile; Google + password; dept skins; paired-nurse cue
- Prefetch login; tiny marketing JS; auth code-split

---

## UI/UX — human expert (not generic AI)

1. Magic Patterns: 4 distinct directions (landing + login)
2. ui-ux-kit adversarial review
3. Approve → lock `docs/DESIGN_SYSTEM.md`
4. Implement only from that system

**Delete** current aurora/glass/Gemini look.

**Ban:** purple AI themes, glass glow stacks, Inter/Roboto defaults, pill/stat hero spam, teal-healthcare autopilot, cream+terracotta cliché, broadsheet cosplay.

**Art direction:** Himalayan clinical institutional — daylight clarity, distinctive type, real hospital imagery, brand-first landing, 2–3 intentional motions.

---

## Dental pilot — enterprise 3D (teeth + face)

In `modules/dental` only:

- Anatomical dentition (FDI tap-fast charting)
- Realistic gingiva
- Human face / craniofacial enterprise-grade
- PBR, HDRI, LOD, snapshots to Storage
- Must make charting faster; 2D odontogram fallback if GPU weak

---

## Hospital Pharmacy — POS-grade

| POS | Hospital |
|-----|----------|
| Products | Medicine/consumable catalog + barcode |
| Purchase | PO → GRN → batch/expiry |
| Stock | FEFO, reorder, adjust, facility transfer, stocktake |
| Sales | Dispense vs Rx + allergy hard-stop + stickers + audit |
| Reports | Expiry, controlled drugs, movers, purchase vs consume |

Pages: dashboard, products, purchase, stock, dispense, patient meds, reports.

---

## Data model (Supabase) — summary

- Tenancy: orgs, facilities, departments, facility_departments, profiles, memberships, department_care_teams
- Patients: identity + `avatar_path`, lifestyle, consents, visit stats
- Flow: encounters, appointments, department_referrals, patient_transfers, encounter_locks
- Clinical core: symptoms, diagnoses, soap, photos, specialty_records, plans, recalls, lab_cases, risk_assessments
- Speed: note_templates, order_sets
- Pharmacy POS: products, suppliers, POs, GRNs, stock_batches, movements, dispense_tickets, controlled_log
- Dental extensions: teeth, perio, ortho, markers3d, readiness
- audit_events, notification_outbox
- Storage: avatars, clinical photos, consents, 3D snapshots

Seed: ≥2 facilities, care-team pairs, referral + transfer samples, pharmacy catalog/POs, disabled future dept rows.

---

## Superadmin / enterprise ops

- Orgs, facilities, enable/disable modules, assign care teams
- KPIs: patients/hour, open encounters, transfer SLA, pharmacy near-expiry
- Sentry, PITR backup/DR, region choice, `.env.example` (publishable only)
- i18n-ready strings (English first; Dzongkha later)

---

## CI / CD

1. oxlint + tsc + Vitest (incl. RBAC helpers)
2. Playwright (full clinical + pharmacy + transfer paths + timing)
3. **Security CI:** RLS isolation (org A cannot read org B); fail if `service_role`/DB password in client bundle; npm audit
4. Lighthouse on `/` + `/login`; fail if auth imports `three`
5. Migration lint; Vercel preview → production on green
6. Pre-prod: OWASP-style IDOR/Storage/XSS checklist signed off

---

## Implementation workstreams (order)

1. Expert design lock (`DESIGN_SYSTEM.md`)
2. Perf foundation — PHI-safe cache rules
3. Landing + login + security headers
4. Supabase spine — RLS forced, private Storage, RLS test suite
5. Auth + routing — never trust client role alone
6. Separate role dashboards/pages shell
7. Central patients + photos + live board + realtime
8. Patient 360
9. Velocity OS
10. Referrals + facility transfers
11. Pharmacy POS — audited dispense; controlled drugs online-authoritative
12. Dental pilot clinical depth + enterprise 3D
13. Plans/recalls/lab/consents/readiness/notify
14. Migrate off localStorage — purge PHI from browser persist
15. Future-dept stubs + docs rewrite
16. CI/CD + perf gates + pen-checklist + DR + secret rotation

---

## Risks

- **Security wins over speed** when they conflict
- Scope is large — keep workstream order
- Naming drift back to DentalApp product title — PR gate
- Optimistic UI vs Rx/stock — server authoritative + clear resync
- 3D perf — LOD + 2D fallback mandatory
- Org PHI isolation before any national MPI
- Credentials in chat/notes — rotate before production

---

## Explicit non-goals (v1)

- Cross-org patient transfer (RBA ↔ MoH) as production path
- US dental insurance ERA
- Full DICOM PACS viewer (metadata + image upload only)
- Building Medicine/Surgery UIs beyond stubs

---

## Workstream todos

- [ ] Requirements inventory as acceptance criteria
- [ ] **Security first** (RLS, secrets, Storage, audit, pen-checklist)
- [ ] Expert human UI / DESIGN_SYSTEM.md
- [ ] Absolute perf program + CI gates
- [ ] Landing + ultra-premium login + security headers
- [ ] Tenancy schema + RLS + seed
- [ ] Auth 2A + dept login + paired nurse
- [ ] Separate role dashboards
- [ ] Central patients + transfers + photo identity
- [ ] Patient 360
- [ ] Clinical velocity OS
- [ ] Pharmacy POS (audited)
- [ ] Enterprise 3D teeth + face
- [ ] Dept modules + future stubs
- [ ] Plans/recalls/lab/consents/readiness/notify
- [ ] Migrate to Supabase SoT (purge PHI from localStorage)
- [ ] CI/CD + security tests
- [ ] Docs rewrite + DR + secret rotation
