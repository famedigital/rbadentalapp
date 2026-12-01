# Premium UI redesign plan — same UI / UX / colors as Code and Chill demos

**Status:** In progress — Waves **U0 / U0b / U1 / U2** shipped (tokens, Huddle login, Pacely shell, Today)  
**Created:** 2026-12-02  
**Updated:** 2026-12-02 — Build started; remaining U3 Patients, U4 Vialo, U5 Carevo/Radiva

**Product surface:** `/suite` only (Wave 1 done)  
**Wave 2** (Supabase memberships) stays **blocked** until this UI pass ships

---

## Goal (locked)

Rebuild the suite so it **looks and feels like** the Code and Chill clinic demos — **same UI patterns, same UX flows, same color language** — applied to RBA Hospital Management / Dental pilot data.

**Fidelity bar:** Side-by-side with the live demos, a non-designer should say “same family.” Not dark AI glass.

**Legal / build rule:** Re-implement from observation. **Do not** buy, unzip, or paste demo source CSS. Match visually; own the code.

**Done-when:**
- Staff clinic OS = Pacely (shell / Today / Patients)
- Pharmacy POS = **Vialo** (pharmacy green, register, Rx queue, inventory/FEFO)
- Patient portal home = Carevo; imaging/results media = **Radiva**
- Patient meds regimen = Kurato
- Patient-facing pharmacy shop cards = Curava Medicines (secondary to Vialo for staff POS)
- **Login / Sign-in = Huddle** (premium dual-panel form + character/motion UX)
- Colors below are token source of truth

---

## Live references (working URLs)

| Priority | Demo | Working URL | Role in our app |
|----------|------|-------------|-----------------|
| 1 | **Pacely** | https://demo.codeandchill.store/pacely/ | Clinic OS shell, Today, Patients, floor/up-next |
| 2 | **Vialo** | https://demo.codeandchill.store/vialo/ | **Pharmacy POS** — Today, Register, Prescriptions lanes, Medicines, Inventory, FEFO/expiry, Reports, Team |
| 3 | **Curava** | https://demo.codeandchill.store/curava/ | Soft navy+seafoam rail; Care grid; patient pharmacy **shop** cards/basket |
| 4 | **Carevo** | https://demo.codeandchill.store/carevo/ | Patient portal home: greeting, vitals, med checklist |
| 5 | **Radiva** | https://demo.codeandchill.store/radiva/ | Imaging / radiographs / results panels, prep, centres, plain-language note |
| 6 | **Kurato Meds** | https://demo.codeandchill.store/kurato/medications | Patient regimen: Current / Dose schedule / Changes |
| 7 | **Huddle** | https://demo.codeandchill.store/huddle/ | **Auth / Login** — Welcome back form, Google, show-password, shapes that watch typing |

Store pages (docs only): [Radiva](https://codeandchill.store/templates/radiva) · [Vialo](https://codeandchill.store/templates/vialo) · [Huddle](https://codeandchill.store/templates/huddle)

**Broken / avoid:**
- `…/curava/pharmacy/shop` → 404 (use Curava → Medicines)
- `…/carevo/home` → 404 (use `/carevo/`)

Older purple dashboard screenshot = structure only; **no purple gradients**.

---

## Color system (sampled — lock these)

| Token | Approx value | Source |
|-------|--------------|--------|
| `--os-paper` | `#F3F2EF` | Pacely |
| `--os-paper-mint` | `#EFF2F0` / `#EDEFEA` | Vialo / Carevo |
| `--os-paper-cool` | `#E5E9E8` / `rgb(229,233,232)` | Radiva |
| `--os-ink` | `#1D2232` | Curava / Radiva navy text |
| `--os-ink-soft` | `#6B6B6B` | Pacely meta |
| `--os-panel` | `#FFFFFF` | Cards |
| `--os-rail-navy` | `#1D2435` | Curava / Radiva curved rail |
| `--os-seafoam` | `#88D3C3` … `#98D8D0` | Curava / Radiva active |
| `--os-pharmacy-green` | deep forest green (Vialo dock/logo/buttons) | **Vialo primary** |
| `--os-pharmacy-mint` | brighter mint (Vialo dark-theme / badges) | Vialo |
| `--os-coral` | `#E8743A` … `#FF6B4A` | Pacely / overlay family |
| `--os-lime` | `#A4D66A` | Carevo active |
| `--os-sage` | `#637067` | Carevo rail |
| `--os-btn-solid` | `#141414` charcoal | Pacely `+ New` |
| Pastel KPIs | peach / mint / sand / lilac | Pacely |
| Now / danger | red now line / rose alerts | Pacely / Vialo badges |

**Module palette lock:**
- **Staff clinic (Dashboard, Patients, Schedule, Clinic):** Pacely paper + coral + charcoal CTAs + Pacely icon rail  
- **Pharmacy tab:** **Vialo pharmacy green** on pale green-grey paper (dock, logo, primary buttons, pickup shelf)  
- **Patient portal:** Carevo mint-cream + lime  
- **Imaging / Media / radiographs:** Radiva cool grey-green paper + navy/seafoam  
- **Patient Meds tab:** Kurato light regimen on Pacely paper  

---

## UX mapping (same flows → our modules)

| Demo UX | Our suite target |
|---------|------------------|
| Pacely slim icon rail | [`MobileShell.tsx`](../src/components/layout/MobileShell.tsx) |
| Pacely Today | [`DashboardView.tsx`](../src/components/dashboard/DashboardView.tsx) |
| Pacely Patients table | [`PatientsView.tsx`](../src/components/patients/PatientsView.tsx) |
| Kurato Meds regimen | [`MedicationsPanel.tsx`](../src/components/patients/MedicationsPanel.tsx) |
| **Vialo** Today / Register / Rx lanes / Inventory / FEFO / Reports | [`PharmacyView.tsx`](../src/components/pharmacy/PharmacyView.tsx) **primary** |
| Curava shop product grid + basket | Secondary patient-facing shop chrome inside pharmacy or portal (if needed) |
| Carevo home | [`PatientPortalView.tsx`](../src/components/portal/PatientPortalView.tsx) |
| **Radiva** results / note / prep / compare scans | Patient Media + radiographs UX in Patients / Portal / Print |
| **Huddle** sign-in | [`LoginPage.tsx`](../src/pages/auth/LoginPage.tsx) (+ optional landing CTA polish) |

### Huddle login UX to mirror
- Split composition: form panel + friendly character/shape stage  
- “Welcome back” / “Please enter your details” calm copy  
- Email + password, show/hide password, Remember, Forgot password  
- Primary **Log in** + **Log in with Google**  
- Motion: shapes follow pointer / watch email typing; look away on password; turn away when password shown  
- Keep our demo role presets as a quiet secondary strip (or post-login only) so Huddle stays premium — do not clutter the hero form with six role portals  
- Re-implement motion in React (no paste of Huddle `app.js`); CSS variables for restyle to Pacely/Huddle paper + charcoal CTA

### Vialo pharmacy flows to mirror
- Today board + quick actions (Scan to sell, Pickup shelf, Refill requests, Batches & expiry)  
- Register / till with FEFO lot+expiry on basket lines  
- Prescriptions: multi-lane queue (drag between states), allergy/interaction check before sign-off  
- Medicines search, Patients, Inventory reorders, expiry timeline, purchase lots, Reports, Team/roles  
- Branch switcher (map to facility)  
- Light + dark; default **light pharmacy green**

### Radiva imaging flows to mirror
- Results dashboard with plain-language radiologist note  
- Report list / filters / download  
- Compare two images (divider) where we have before/after tooth or radiograph pairs  
- Prep checklist for upcoming imaging  
- Body/region guide adapted to dental (OPG / PA / Bitewing / CBCT capsules)

---

## Target architecture

```mermaid
flowchart TB
  demos[CodeAndChill_Demos]
  tokens[OS_ColorTokens]
  login[HuddleLogin]
  shell[PacelyRail_Shell]
  today[PacelyToday]
  patients[PacelyPatients]
  meds[KuratoMeds]
  pharmacy[VialoPOS]
  portal[CarevoHome]
  imaging[RadivaResults]
  demos --> tokens
  tokens --> login
  tokens --> shell
  login --> shell
  shell --> today
  shell --> patients
  patients --> meds
  shell --> pharmacy
  shell --> portal
  patients --> imaging
  portal --> imaging
```

---

## Implementation waves (execute only after approval)

### Wave U0 — Token lock
[`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) + [`src/index.css`](../src/index.css): full token table including `--os-pharmacy-green` and Radiva cool paper. Kill aurora/gemini/purple glow defaults.

### Wave U0b — Huddle Login (can run with U0 / before or after U1)
Restyle [`LoginPage.tsx`](../src/pages/auth/LoginPage.tsx) to Huddle: dual panel, watching shapes, Google + email, password privacy motion. Demo presets demoted to footer chips. QA vs https://demo.codeandchill.store/huddle/

### Wave U1 — Pacely shell
[`MobileShell.tsx`](../src/components/layout/MobileShell.tsx)

### Wave U2 — Pacely Today
[`DashboardView.tsx`](../src/components/dashboard/DashboardView.tsx)

### Wave U3 — Pacely Patients + Kurato Meds restyle
[`PatientsView.tsx`](../src/components/patients/PatientsView.tsx), [`MedicationsPanel.tsx`](../src/components/patients/MedicationsPanel.tsx)

### Wave U4 — **Vialo Pharmacy POS** restyle/rebuild chrome
[`PharmacyView.tsx`](../src/components/pharmacy/PharmacyView.tsx) — green dock, Rx lanes, FEFO inventory UI aligned to Vialo pages (Today/Register/Prescriptions/Inventory)

### Wave U5 — Carevo Portal + Radiva Media/Imaging
[`PatientPortalView.tsx`](../src/components/portal/PatientPortalView.tsx); radiographs/media panels → Radiva results language  
Then Schedule/Admin cascade + screenshot QA vs demos.

**Then** unlock Wave 2 (auth/memberships).

---

## Explicit non-goals

- No pasting demo zips/source  
- No Wave 2 during this pass  
- No dark AI glass default  
- No purple gradient brand  

---

## Approval gate

Reply **`approve UI plan`** to start **Wave U0 → U1** only.
