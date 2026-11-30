# Design system — Hospital Management

**Product:** Hospital Management (RBA / Bhutan)  
**Pilot module:** Dental  
**Direction:** Himalayan clinical institutional — calm, precise, high-trust

## Brand

- Lead with **Hospital Management**, never “Dental OS” as product name  
- Dental appears only as pilot footnote on marketing  

## Color (60 / 30 / 10)

| Token | Hex | Role |
|-------|-----|------|
| `--hm-ink` | `#14201c` | Primary text / chrome |
| `--hm-paper` | `#f4f1ea` | Page ground (warm parchment, not cream-cliché lifestyle) |
| `--hm-mist` | `#e7ece8` | Panels |
| `--hm-pine` | `#1f4d3a` | Primary accent (institutional pine — not teal autopilot) |
| `--hm-pine-bright` | `#2d6a4f` | Hover / focus |
| `--hm-maroon` | `#6b2d3c` | Ceremonial secondary accent / alerts soft |
| `--hm-danger` | `#b42318` | Hard stops (allergy) |
| `--hm-warn` | `#b54708` | Warnings |
| `--hm-ok` | `#027a48` | Success |
| `--hm-line` | `#cfd8d2` | Borders |

Light clinical daylight is default. Dark clinical night is optional via `.hm-dark` — restrained, no neon glow.

## Typography

- Display: **"Fraunces"** (expressive, not Inter)  
- UI: **"Source Sans 3"** (readable clinical density)  
- Never default to Inter / Roboto / Arial as brand fonts  

## Layout rules

- Landing hero: one composition — brand, one headline, one sentence, CTA, full-bleed photo plane  
- No card grids / stat strips / pill clusters in hero  
- Clinical desktop: dense EHR tables; mobile: thumb zones  
- Dept skins: accent override only (`--hm-dept-accent`)  

## Motion

1. Login focus ring fade (120ms)  
2. Board row select (100ms)  
3. Photo confirm scale (150ms)  

No decorative ambient blobs.

## Banned (AI slop)

Purple gradients, glassmorphism stacks, neon glow, emoji chrome, Inter-default stacks, teal-on-white healthcare autopilot, cream+terracotta lifestyle cliché, broadsheet hairlines.

## Components

- `HmButton`, `HmInput`, `HmShell`, `HmIdentityStrip`, `HmBoardRow`  
- Prefer borders + paper panels over multi-shadow cards  

## Perf

Marketing/login: no Three.js. Clinical 3D lazy-loaded inside Dental pilot only.
