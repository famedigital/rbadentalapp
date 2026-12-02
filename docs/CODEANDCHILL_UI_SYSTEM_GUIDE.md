# Code & Chill Healthcare UI/UX System — Reusable Agent Playbook

**Purpose:** A standalone, project-agnostic design & component guide distilled from **Pacely**, **Kurato**, **Carevo**, **Curava**, **Radiva**, and **Vialo**. Any AI agent or developer can drop these tokens, layout shells, menu effects, and module patterns into new healthcare, clinic, pharmacy, or SaaS projects.

---

## 1. Core Design Philosophy

1. **Warm Paper & Tonal Layering (No Dark AI Glass):**
   - Avoid neon glows, purple-blue AI gradients, and heavy dark glass stacks.
   - Default to calm **warm paper / stone** (`#f3f2ef`, `#e2e1dc`, `#eef1ec`) with crisp white (`#fdfdfb` / `#ffffff`) cards and **1px hairline borders** (`rgba(27,26,24,0.08)`).
2. **Typography (`Urbanist`):**
   - Load `Urbanist` (weights `400, 500, 600, 700, 800`) and use `tabular-nums` on all clinical KPIs, vitals, timestamps, and stock counts.
3. **2-Accent Discipline:**
   - **Action Anchor:** Deep ink (`#1b1a18`), forest green (`#2f3e34`), or pharmacy green (`#1a5c3a`) for primary CTAs and active navigation pills.
   - **High-Signal Highlight:** Electric lime (`#a4d66a` / `#eafa4f`), burnt coral (`#d9532a`), or seafoam (`#72cfc0`) used **sparingly** for adherence, live time markers, and `+ New` actions.
   - **Semantic Pills (Light-Mode High Contrast):**
     - **Good / Normal / Dispensed:** `bg-[#dcfce7] text-[#166534] border-[#22c55e]/35`
     - **Warn / Pending / Filling:** `bg-[#fef3c7] text-[#92400e] border-[#f59e0b]/40`
     - **Danger / Allergy / Expired:** `bg-[#fee2e2] text-[#991b1b] border-[#ef4444]/30`
     - **Info / Checked-In / Scheduled:** `bg-[#e0f2fe] text-[#075985] border-[#0284c7]/30`

---

## 2. CSS Design Tokens & Smooth Motion (`index.css`)

```css
:root {
  --os-paper: #f3f2ef;
  --os-paper-mint: #eff2f0;
  --os-paper-sage: #eef1ec;
  --os-card: #fdfdfb;
  --os-card-2: #f6f5f2;
  --os-panel: #ffffff;
  --os-side: #e7e4dd;
  --os-ink: #1b1a18;
  --os-ink-soft: #67635b;
  --os-line: rgba(27, 26, 24, 0.08);
  --os-line-2: rgba(27, 26, 24, 0.15);
  --os-shadow: 0 1px 2px rgba(27, 26, 24, 0.05), 0 10px 26px -16px rgba(27, 26, 24, 0.22);
  --os-shadow-lg: 0 2px 6px rgba(27, 26, 24, 0.07), 0 28px 60px -24px rgba(27, 26, 24, 0.34);
  --os-coral: #d9532a;
  --os-forest: #2f3e34;
  --os-lime: #a4d66a;
  --os-pharmacy-green: #1a5c3a;
  font-family: "Urbanist", system-ui, sans-serif;
}

@keyframes osFadeSlide {
  from { opacity: 0; transform: translateY(5px); }
  to   { opacity: 1; transform: translateY(0); }
}

.os-page-enter {
  animation: osFadeSlide 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

.os-card-lift {
  transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 160ms ease;
}
.os-card-lift:hover {
  transform: translateY(-1px);
  box-shadow: var(--os-shadow-lg);
}

.os-dock-float {
  box-shadow: 0 4px 14px -4px rgba(27, 26, 24, 0.14), 0 18px 36px -16px rgba(27, 26, 24, 0.25);
}
```

---

## 3. Navigation & Menu Effects (6 Archetypes)

| Archetype | Best For | Desktop Navigation | Mobile Navigation | Signature Effect |
|---|---|---|---|---|
| **Pacely** | Clinic / Doctor / Nurse OS | Collapsible warm-taupe left rail + `⌘K` top bar | Floating white capsule dock with ink-black active pill | Live red time cursor on chair/room swimlanes + `osFadeSlide` tab transitions |
| **Kurato** | Patient Chart & Meds | Folder-tab top bar (`Specialty ⌄`) + centered icon circles that expand into a white pill on active route | Floating dark capsule dock with electric-lime active pill | 4-slot daily dose tiles (`Morning / Midday / Evening / Night`) + radial adherence rings |
| **Carevo** | Patient Health Portal | Narrow `#2f3e34` forest left icon rail + `⌘K` top bar + right booking calendar | Floating `#2f3e34` bottom pill bar with `#8cd03a` active tile | Forest-green greeting hero + 4 pastel KPI tiles + interactive medication adherence progress bar |
| **Curava** | Consumer Care & Telehealth | Curved dark-navy left rail with traveling seafoam (`#72cfc0`) active bubble | Bottom dock with elevated seafoam `+` notch | 10-service care icon grid + smoothed vitals area charts |
| **Radiva** | Radiology / Imaging Portal | Floating dark-charcoal top pill nav with curved active cutout + 3-part segmented search | Fixed bottom dock | Plain-English radiologist note + before/after scan diff slider |
| **Vialo** | Pharmacy & Dispensary OS | Centered floating top pill nav + deep-green (`#1a5c3a`) left icon dock | 2-row header + horizontally scrollable pill tabs + floating green dock | 4-lane Rx Kanban (`Received → Filling → Pharmacist Check → Ready`) + split POS Register |

### Essential UX Patterns to Always Include
1. **`⌘K` / `Ctrl+K` Global Command Search:** Focuses search input on `Meta+K` / `Ctrl+K`, closes on `Esc`, shows `<kbd>⌘K</kbd>` hint pill.
2. **Role-Tinted Floating Mobile Dock:** Never cram desktop sidebars onto `390px` screens. Render a 4–5 item bottom capsule (`min-h-[48px]`, `rounded-2xl`, `backdrop-blur-md`, solid role-colored active pill with white icon/text).
3. **Keyed Page Wrapper:** Wrap main workspace content in `<div key={activeTab} className="h-full os-page-enter">` for instant, smooth tab transitions.

---

## 4. Module Blueprints

### A. Doctor & Nurse OS (Pacely)
- **Header:** Greeting + Date + **Active Department selector pill** + `+ New` / `Book a visit` actions.
- **KPI Strip:** 4 compact pastel tiles (`In Care`, `Queue`, `Emergencies`, `Readiness`) — never half the viewport.
- **Split Workspace:** Left = **Active Patient File** (identity, allergies alert strip, quick clinical actions, 3D/chart link); Right = **Up Next / Chair Queue** with 1-tap status progression (`Pending → Scheduled → Checked-In → In-Chair → Done`).
- **Schedule:** Multi-chair swimlanes (`08:00–18:00`) with high-contrast semantic chips and inline Shift / Replace / Cancel controls.

### B. Medications & Charting (Kurato)
- **Summary Strip:** Active meds count, daily doses, weekly adherence `%`, and soonest-to-run-out warning.
- **Medication Card:** Drug + multiplier (`×2`), radial adherence ring, dosage/purpose, **4-slot daily schedule** (`Morning 08:00`, `Midday 13:00`, `Evening 19:00`, `Night 22:30`), supply meter (`days left`), and `Refill` / `Stop` actions.
- **Sub-tabs:** `Current` · `Dose Schedule` (7-day tick matrix) · `Changes` (vertical timeline).

### C. Patient Portal (Carevo + Curava + Radiva)
- **Greeting Hero:** Deep forest `#2f3e34` card with `#a4d66a` readiness badge, patient switcher, and 4 pastel KPI tiles.
- **Sub-tabs:**
  1. `Overview & Vitals`: Heart rate, Blood pressure, Sleep, Weight/BMI cards + Care Service grid + Door QR check-in + Telegram/Email reports.
  2. `Visits & Doctors`: Upcoming visits + specialty doctor directory + slot-chip self-booking.
  3. `My Medicines`: Today's doses interactive checklist with progress bar + 4-slot daily schedule + Do's & Don'ts guide.
  4. `Labs & Imaging`: Lab results table with semantic status pills + Radiology/OPG/CBCT plain-English notes.

### D. Pharmacy & Dispensary OS (Vialo)
- **Header:** Deep pharmacy green `#1a5c3a` badge + `Dispense` · `Register (POS)` · `Stock IN/OUT` · `Formulary` · `Audit` · `Reports`.
- **4-Metric Strip:** `Pending Rx`, `Dispensed`, `Low Stock`, `Near Expiry`.
- **4-Lane Rx Queue Board:** `Received` → `Filling` → `Pharmacist Check` → `Ready / Dispensed` with **3-Rights Verification** (`Right Medicine`, `Right Dose`, `Right Patient`) and allergy/interaction guardrails.
- **Counter Register (POS):** Split view with `Pickup Shelf` (1-click bagged Rx) + `Front Store OTC` (FEFO batch/expiry) + `This Sale` basket (`Card / HSA / Cash`).
