# Design system — Hospital Management (Clinic OS)

**Product:** Hospital Management (RBA / Bhutan)  
**Pilot module:** Dental  
**UI family:** Code and Chill clinic demos — Pacely / Vialo / Curava / Carevo / Radiva / Huddle / Kurato  
**Direction:** Light warm paper, charcoal CTAs, coral signal — not dark AI glass

## Brand

- Lead with **Hospital Management**, never “Dental OS” as product name  
- Dental appears only as pilot footnote on marketing  

## Color (OS tokens in `src/index.css`)

| Token | Hex / value | Role | Source |
|-------|-------------|------|--------|
| `--os-paper` | `#F3F2EF` | Page ground | Pacely |
| `--os-paper-mint` | `#EFF2F0` | Pharmacy ground | Vialo |
| `--os-paper-cool` | `#E5E9E8` | Imaging ground | Radiva |
| `--os-card` / `--os-panel` | `#FDFDFB` / `#FFF` | Surfaces | Pacely |
| `--os-ink` | `#1B1A18` | Primary text | Pacely |
| `--os-ink-soft` | `#67635B` | Meta / muted | Pacely |
| `--os-side` | `#E7E4DD` | Icon rail | Pacely |
| `--os-btn-solid` | `#1F1E1B` | Primary CTA | Pacely `New` |
| `--os-coral` / `--os-now` | `#D9532A` | Signal / now line | Pacely |
| `--os-tile-*` | peach / mint / sand / lilac | KPI tiles | Pacely |
| `--os-pharmacy-green` | `#1A5C3A` | Pharmacy dock / logo | Vialo |
| `--os-pharmacy-mint` | `#6ECF9A` | Pharmacy badges | Vialo |
| `--os-rail-navy` | `#1D2435` | Curved rail | Curava / Radiva |
| `--os-seafoam` | `#88D3C3` | Active rail | Curava / Radiva |
| `--os-lime` | `#A4D66A` | Portal active | Carevo |
| `--os-sage` | `#637067` | Portal rail | Carevo |

Legacy `--hm-*` aliases map to OS paper for landing continuity.

## Module palette lock

- **Staff clinic** (Today / Patients / Schedule / Clinic): Pacely paper + coral + charcoal  
- **Pharmacy:** Vialo pharmacy green on mint paper  
- **Patient portal:** Carevo mint-cream + lime  
- **Imaging / media:** Radiva cool paper + navy/seafoam  
- **Meds regimen:** Kurato on Pacely paper  
- **Login:** Huddle dual-panel + watching shapes  

## Typography

- Suite UI: **"Urbanist"** (Pacely family)  
- Marketing display: **"Fraunces"**  
- Fallback UI: **"Source Sans 3"**  
- Never Inter / Roboto / Arial as brand fonts  

## Layout rules

- Pacely slim **icon rail** (~72px), white active tile, coral mark  
- Today: greeting + date meta, pastel KPI row, floor / up-next, charcoal + coral CTAs  
- Login: Huddle card — stage + form; demo presets demoted to footer chips  
- Landing hero: one composition — brand, one headline, one sentence, CTA, full-bleed photo  
- Prefer paper panels + hairline borders over multi-shadow glass stacks  

## Motion

1. Huddle shapes track pointer / email; look away on password  
2. Rail active tile settle (~140ms)  
3. KPI / row press scale (~100ms)  

No decorative ambient blobs / purple aurora.

## Banned

Purple gradients, dark glassmorphism default, neon glow, emoji chrome, Inter-default stacks, teal-on-white healthcare autopilot, cream+terracotta lifestyle cliché, broadsheet hairlines.

## Compat class remap

Existing `aurora-bg`, `glass-*`, `gemini-*` class names now resolve to **light OS paper** surfaces so older views inherit the family during the restyle waves.
