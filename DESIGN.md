# Garagefy — Design System (`DESIGN.md`)

## Brand Identity & Creative Direction
Garagefy's visual identity is built strictly from its four brand colours — **Garagefy Yellow (`#FFD426`), Black (`#111111`), White (`#FFFFFF`), and Brand Blue (`#0B5ED7` / `#012EAF`)** — so web, apps, and videos stay unmistakably cohesive.

- **Use Scene:** Luxembourg & border-region drivers seeking fast, transparent body-repair estimates from real small independent body shops (*carrosseries*), with clear trust explanations and direct shop discovery.

## 1. Colour System (Strict 4-Colour Brand Palette)
No off-brand colours (no green, purple, teal, or unrelated accents). Every token is derived from yellow `#FFD426`, black `#111111`, white `#FFFFFF`, and brand blue `#0B5ED7` / `#012EAF`:

| Role | Token | Hex / Value | Contrast Notes |
| --- | --- | --- | --- |
| Brand Canvas | `sun.400` / `--gf-yellow` | `#FFD426` | Signature hero & header band |
| Brand Soft Band | `sun.50` / `--gf-yellow-soft` | `#FFFDF2` | Tonal section separation |
| Brand Soft Chip | `sun.100` / `--gf-yellow-tint` | `#FFF6CC` | Region pills, callout icon backing |
| Brand Hairline | `sun.200` | `#FFE57A` | Subtle borders on yellow tint |
| Primary Action | `brand.600` / `--gf-blue` | `#0B5ED7` | Primary buttons, links on white (6.0:1 vs `#FFFFFF`, AA+) |
| Primary Hover | `brand.700` | `#094BB3` | Primary button hover (8.1:1 vs `#FFFFFF`, AAA) |
| Deep Logo Blue | `brand.800` / `--gf-blue-deep` | `#012EAF` | Links & accents on `#FFD426` yellow (8.4:1, AAA) and `#EBF3FF` (9.8:1, AAA) |
| Blue Soft Surface | `brand.50` / `--gf-blue-tint` | `#EBF3FF` | Verified badge fill, info panels, specialty tags |
| Blue Border | `brand.200` | `#B3D1FF` | Hairline border on blue-tinted surfaces |
| Primary Ink | `ink.900` / `--gf-black` | `#111111` | Primary text (18.9:1 on white, 13.3:1 on `#FFD426` — AAA) |
| Secondary Ink (on yellow) | `ink.800` | `#262626` | Secondary text on `#FFD426` (10.4:1 — AAA) |
| Secondary Ink (on white) | `ink.700` | `#3D3D3D` | Secondary body copy on white (10.7:1 — AAA) |
| Muted Ink (on white) | `ink.600` | `#595959` | Captions & metadata on white (7.0:1 — AAA) |
| Primary Surface | `white` | `#FFFFFF` | Flat cards and main content sections |
| Subtle Surface | `ink.50` | `#F7F7F7` | Tonal alternating section & inner flat containers |
| Hairline Border | `ink.200` | `#E5E5E5` | Flat card outlines and section dividers |
| Control Border | `ink.300` | `#CCCCCC` | Inputs, selects, outline buttons |
| On-Yellow Border | `border.onYellow` | `rgba(17, 17, 17, 0.16)` | Crisp dividers on `#FFD426` yellow |

## 2. 8-Point Grid Spacing System
All layout margins, padding, gaps, section rhythm, and control heights are multiples of **8px** (`8, 16, 24, 32, 40, 48, 56, 64, 80`), using **4px** only for micro-details (e.g., compact badge vertical padding or tight icon-to-label gap).
- **Control heights:** `32px` (`sm`), `40px` (`md`), `48px` (`lg`), `56px` (`xl`)
- **Navbar height:** `64px`
- **Card padding:** `24px` mobile (`6`), `32px` desktop (`8`)
- **Section vertical rhythm:** `48px` mobile (`12`), `64px`–`80px` desktop (`16`–`20`)

## 3. Typographic Hierarchy
- **Display & Headings:** `Plus Jakarta Sans` (`600, 700, 800`, tight tracking `-0.02em` to `-0.03em`)
- **Body, UI & Captions:** `DM Sans` (`400, 500, 600, 700`, `16px` mobile inputs to avoid iOS zoom)
- **Scale:**
  - Display (Hero H1): `32px / 40px / 48px`, `800`, line-height `1.12`
  - Page H1: `28px / 36px`, `800`, line-height `1.18`
  - Section H2: `22px / 28px`, `700`, line-height `1.25`
  - Card H3: `18px`, `700`, line-height `1.33`
  - Lead: `18px`, `500`, line-height `1.55`
  - Body: `16px`, `400`, line-height `1.6`
  - Secondary Body: `14px`, `400/500`, line-height `1.55`
  - Caption / Label: `12px`, `600/700`, line-height `1.4`
- **Tabular Numbers & Monospace:** `tabular-nums` for counts/phone numbers; monospace strictly for 17-character VINs and reference IDs.

## 4. Surface Hierarchy & Restrained Elevation
- **Flat surfaces first:** Separation is achieved through tonal bands (`#FFD426`, `#FFFFFF`, `#F7F7F7`, `#FFFDF2`) and crisp `1px solid` hairline borders rather than heavy shadows.
- **Restrained elevation:** Shadows are reserved strictly for true floating overlays (`MenuList`, `Popover`, `Modal`, `Drawer`, Leaflet map `Popup`): `0 8px 24px rgba(17, 17, 17, 0.12)`.

## 5. Component Consistency
- **Corner radii:** `16px` (`2xl`) for cards/panels, `12px` (`xl`) for controls/buttons/inputs/maps, `8px` (`lg`) for specialty chips, `full` for status/region pills and step numbers.
- **Verified Transparency:** Every "Verified Independent" badge pairs with plain-language disclosure explaining both what Garagefy checked (active independent workshop, confirmed street address and contact info, not a dealer chain) and what it does not guarantee (workmanship, pricing, warranties, or availability).
