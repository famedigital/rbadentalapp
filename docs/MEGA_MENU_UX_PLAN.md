# Mega-Menu Information Architecture & Readability Upgrade Plan

**Status:** Plan for review (ready to implement on approval)  
**Date:** 2026-12-02  
**Driven by:** Doctor & Nurse feedback + Screenshot audit (`localhost:5173/suite`) + Enterprise Clinical UX Research

---

## 1. Problems Identified in Current Screenshot

1. **Typography Too Small (`9px–11px`):** Queue items, complaint chips, bundle descriptions, and header pills use `10px–11px` text, making clinicians squint during fast `1:80` OPD sessions.
2. **Too Many Simultaneous Buttons & Rows:**
   - Top bar has **9+ controls** (`Search`, `Dept`, `Lab`, `+ New`, `Inbox`, `Theme`, `Camera`, `Allergy`, `Patient`, `Account`).
   - Dashboard header adds **another 7 pills** (`Mother → Dept`, `Fast OPD`, `Today`, `Dash`, `Outcomes`, `+ Patient`, `Book`).
3. **No Clear Explanation of Tools:** New doctors/nurses see abbreviations (`Dash`, `Outcomes`, `Depts`, `Fast OPD`) without a plain-English explanation of what each tool is for.

---

## 2. Research-Backed Solution

### A. 4 Primary Menus + Descriptive Mega Menu (Click-to-Open)
Replace scattered pills and extra header rows with **4 clean top-level menus**. Clicking any menu smoothly drops down a crisp white **Mega Menu panel** (`2-column` grid, `Esc` to close) where every item has a **clear `14px` title + `12px` plain-English description** explaining what it does:

| Primary Menu | Sub-Items Inside Mega Menu (with "What it's for" description) |
|---|---|
| **1. Clinical ▾** | • **OPD Fast Flow** — *1-screen visit: complaint, smart bundles & next patient*<br>• **3D Dental Chart** — *Interactive 32-tooth WebGL odontogram & tooth logs*<br>• **Specialty Departments** — *Endo, OMFS, Prostho, Ortho (ABO), Perio & Implants*<br>• **Hospital Overview & Outcomes** — *Daily KPIs, caseload charts & busiest hours* |
| **2. Patients ▾** | • **Master Patient Index** — *Search CID, edit bio-data, allergies & history*<br>• **Chair Schedule** — *Day / Week / Month bookings, shift & approvals*<br>• **Print Bio-Data & Records (PDF)** — *Export full history by date or year range*<br>• **Patient Portal View** — *Preview patient vitals, meds & Door QR check-in* |
| **3. Labs & Pharmacy ▾** | • **Laboratory & Sample Stickers** — *Order tests, print 58×40mm QR stickers & enter readings*<br>• **Async Lab Review Queue** — *Verify incoming lab reports & push Rx to Pharmacy*<br>• **Pharmacy & Register POS** — *4-lane Rx Kanban, FEFO stock & counter checkout*<br>• **Quick Clinical Log / Multi-Rx** — *Typeahead drug search, stock=0 Buy Outside & multi-meds* |
| **4. Clinic Ops ▾** | • **Clinical Inbox** — *Async Doctor ↔ Lab ↔ Pharmacy ↔ Patient messages*<br>• **Photo Studio** — *Intraoral & extraoral clinical photography*<br>• **SuperAdmin & Multi-Tenant** — *Create doctor/nurse/lab logins, hospitals & branches* |

### B. Readable Clinical Typography Standard (`14px` Baseline)
- **Buttons, Nav Links, Inputs & Queue Titles:** **`14px`** (`text-sm`), minimum height `38px–40px`.
- **Descriptions & Metadata:** **`12px`** (`text-xs`) — eliminate `9px–10px` micro-text on interactive controls.
- **Page & Patient Headings:** **`20px–22px`** (`text-xl`) bold.

### C. Clean Workspace Layout
- **Top Bar (Only 4–5 items):** `[HM]  [Clinical ▾  Patients ▾  Labs & Pharmacy ▾  Clinic Ops ▾]  [⌘K]  [Alerts/Inbox]  [Account]`
- **Dashboard (`OpdFastFlow`):** Remove the redundant second row of 7 pills (`Today / Dash / Outcomes`, `+ Patient`, `Book`, `Mother → Dept`), leaving **100% of the canvas** for the **Chair Queue** and **Smart Visit Card** in crisp `14px` typography.

---

## 3. Files to Update (Upon Approval)
1. `src/components/layout/MegaMenuBar.tsx` (new clean 4-menu Mega Menu component with keyboard `Esc` support & descriptions)
2. `src/components/layout/MobileShell.tsx` (wire `MegaMenuBar` into a calm, roomy `52px` header; remove button clutter)
3. `src/components/dashboard/DashboardView.tsx` (remove redundant Row-2 pill bar; keep clean `18px–20px` greeting + `OpdFastFlow`)
4. `src/components/dashboard/OpdFastFlow.tsx` (upgrade all text/buttons to `14px` / `12px`, generous padding, clean hierarchy)
