# Garagefy — Design System (`DESIGN.md`)

## Creative Direction
Simple, focused European automotive quote flow anchored in **Garagefy Yellow & Precision Cobalt Blue**, pairing the speed and clarity of the original early-December layout with crisp modern surfaces, high-contrast typography, and tactile UI controls.

- **Use Scene:** Luxembourg & border-region drivers seeking fast body-repair estimates without multi-screen clutter — clear headline CTA on Home, direct single-card intake form on `/fix-it`, and fast browsing across 33 verified small independent body shops.

## Color System (Tokens)
- **Canvas Surface:** Sunlit Garagefy Yellow (`#FFD426`, gradient `#FFE047` -> `#FFD426` -> `#F6C51B`, soft accent `#FFF6CC`)
- **Primary Action Accent:** Precision Cobalt Blue (`#0B5ED7`, hover `#094BB3`, active `#073B8F`, soft tint `#EBF3FF`)
- **Primary Ink:** Deep Royal Navy (`#0D1F44`) for AAA contrast on both yellow canvas and white cards; muted slate `#475569` / `#64748B`
- **Verified Status Accent:** Workshop Emerald (`#0E8A5F`, soft fill `#E8F7F0`)
- **Card Surface & Elevation:** Pure White (`#FFFFFF`), `1px solid rgba(13, 31, 68, 0.10)` hairline border, soft navy shadow `0 20px 50px -15px rgba(13, 31, 68, 0.16)`, top `4px solid #0B5ED7` signature accent

## Typography
- **Display & Headings:** `Plus Jakarta Sans` (`600, 700, 800`, tight tracking `-0.025em`)
- **Body & Form Controls:** `DM Sans` (`400, 500, 600, 700`, `16px` mobile inputs to avoid iOS zoom)
- **Codes & Counters:** `font-variant-numeric: tabular-nums` and monospace strictly for 17-character VINs and reference IDs
