# Clinical UX Research & High-Volume OPD Redesign Study (1:80 Ratio)

**Prepared for:** Royal Bhutan Army Medical & Dental OS  
**Date:** 2026-12-02  
**Goal:** Eliminate extraneous cognitive load and click fatigue for Doctors and Nurses in high-volume outpatient care (`1:80` clinician-to-patient ratio) while keeping every smart clinical capability intact.

---

## 1. Evidence-Based Clinical UX Findings

### A. Cognitive Load Theory in EHRs
Clinician working memory handles three loads simultaneously:
1. **Intrinsic Load** — medical complexity of the patient (cannot be removed).
2. **Germane Load** — clinical reasoning and treatment planning (should be supported).
3. **Extraneous Load** — mental effort wasted hunting through tabs, decoding cluttered screens, and repeating data entry (**must be eliminated**).

Lower EHR System Usability Scale (SUS) scores and high clicks-per-patient directly predict clinician burnout, charting fatigue, and split attention away from the patient.

### B. Doctor–Nurse Dyad Separation (Stop Showing Identical Screens)
- **Nurse Mental Model (Pre-Visit & Triage):** *Who arrived? → Take Vitals / Verify Allergies → Seat in Chair / Mark Ready for Doctor.*
- **Doctor Mental Model (Exam & Action):** *Who is in my chair? → What is the chief complaint / finding? → Order Lab or Write Rx → Done, Next Patient.*
- Giving both roles the same multi-tab clinical workspace forces both to filter out 60–70% of irrelevant controls on every patient.

### C. Progressive Disclosure & Smart Order Bundles
- **Progressive Disclosure:** Show only the 3–4 primary actions needed for a routine visit upfront. Tuck advanced tools (`Outcomes`, `All 9 Dept Forms`, `6-site Perio`, `Audit`, `Admin`) behind a secondary `More / Advanced` drawer.
- **Smart Order Bundles:** Instead of selecting tests and drugs one-by-one from scratch every time, surface **1-tap condition bundles** (e.g., *Acute Pulpitis / Abscess* → `CBC + Fasting Glucose` + `Amoxicillin 500mg + Ibuprofen 400mg`; *Surgical Extraction* → `PT/INR + RFT` + `Post-Op Analgesic + CHX Rinse`).

### D. Tiered Alert Architecture (Zero Alert Fatigue)
- **Critical Modal / Banner:** Only for life-safety contraindications (e.g., Penicillin allergy when prescribing Amoxicillin).
- **Passive Inline Badge:** For stock=0 (`Buy Outside`), mild cautions, or care gaps.
- **Async Review Queue:** Non-urgent lab reports and post-med patient recovery updates reviewed in batches without interrupting chairside care.

---

## 2. UX Audit of Current DentalApp Doctor & Nurse Flows

| Current Friction Point | Where It Happens | Impact in a 1:80 Clinic |
|---|---|---|
| **Fragmented single visit** | `DashboardView` → `ScheduleView` → `ChartView` → `ClinicToolsView` → `LabView` | **12–18 clicks** across 5–6 tabs to complete 1 patient. |
| **Header & control density** | `MobileShell` + `DashboardView` | Too many simultaneous pills (`Mother`, `Dept`, `Today/Dash/Outcomes`, `Lab Bell`, `Inbox`, `New`, `Camera`, `Theme`, `Quick-launch`). |
| **Identical Doctor/Nurse UI** | `ROLE_TABS.doctor` vs `ROLE_TABS.nurse` | Nurses see specialist department forms; Doctors see scheduling admin controls. |
| **Static forms in Depts** | `ClinicToolsView` (9 dept forms) | Requires manual selection even for routine 30-second OPD cases. |

---

## 3. Recommended Solution: "OPD Fast Flow" (3–4 Clicks per Patient)

### 1. Nurse "Triage Whiteboard" (2-Step Screen)
- **Left:** Live Arrival Queue (`Scheduled`, `QR Checked-In`, `Waiting`).
- **Right:** 1-Tap Triage Card:
  - Verify **Allergies** & **Vitals** (`BP`, `Pulse`, `Temp`, `Pain 0–10`).
  - 1-Tap **`Mark Ready for Doctor (Seat in Chair)`** — sends an instant signal to the Doctor's queue.

### 2. Doctor "1-Screen Smart Visit" (3-Step Screen)
- **Left Rail (Simplified to 3 Primary Tabs + `More ▾`):**
  1. **OPD Visit** (Default — combines Queue + Exam + Smart Orders + Async Lab Review)
  2. **3D Chart** (Full WebGL odontogram when needed)
  3. **Patients** (Master records & historical Bio-Data print)
  4. **`More ▾`** (`Schedule`, `All 9 Depts`, `Lab Console`, `Outcomes`)
- **Right 1-Screen Visit Card (for the active patient):**
  1. **Findings & 3D:** 1-tap chief complaint chips (`Toothache`, `Swelling`, `Caries`, `Routine Check`) + optional `Open 3D Tooth`.
  2. **Smart Order Bundles (1-Tap):** Auto-suggests Lab + Rx bundles by complaint, or expand `MultiRxComposer` (typeahead + `Stock 0 → Buy Outside`).
  3. **One Primary CTA:** **`Complete Visit & Send to Lab / Pharmacy`** — advances queue to the next patient automatically.

### Expected UX Impact
- **Clicks per routine OPD visit:** Reduced from **12–18 clicks** to **3–4 clicks**.
- **Visible controls on primary Doctor/Nurse screen:** Reduced by **~65%**.
- **Zero lost intelligence:** All 9 departments, 3D Chart, Ortho ABO, Lab Stickers, Multi-Rx, and Outcomes remain 1 click away when needed.
