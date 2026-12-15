# Garagefy — Design System (`DESIGN.md`)

## Creative Direction & Industry Benchmark
Inspired by leading European vehicle-repair marketplaces (**Fixico**, **Vroomly**, **FairGarage**, **iDGARAGES**): daylight clarity, documentary workshop photography, calm trustworthy consumer typography, zero generic dark-neon tropes, and immediate task entry.

- **Use Scene:** Drivers in Luxembourg inspecting a scratch, dent, bumper scuff, or body modification outdoors or on mobile on the go — requiring high-contrast daylight legibility (`>= 4.5:1`), 16px+ form inputs, real interactive map coverage, and photorealistic proof of workmanship.
- **Modes:** Landing & Directory in **Persuade** mode (editorial photography, before/after repair slider, live regional Leaflet map); Quote Request Wizard in **Operate** mode (fast 3-step progression with inline license-plate prefill).

## Color System (Tokens)
- **Canvas Surface:** `#F6F7F9` (Alabaster) and `#FFFFFF` (Pure White)
- **Primary Ink:** `#0F213D` (Deep Automotive Navy — headings & primary labels)
- **Secondary Body Ink:** `#42526B` (Slate — body copy) & `#64748B` (Muted metadata)
- **Primary Action Accent:** `#1B4FD8` (European Mobility Blue, hover `#143FB0`)
- **Verified Status Accent:** `#0E8A5F` (Workshop Emerald, soft fill `#ECFDF5`)
- **Warm Highlight (Inspection Hotspots):** `#C2410C` / `#EA580C` (sparingly for selected damaged vehicle panels)
- **Borders:** Hairline `#E2E7EE` (focused `#1B4FD8`)

## Typography
- **Display & Headings:** `Plus Jakarta Sans` (`600, 700, 800`, tracking `-0.025em`)
- **Body, Tables & Form Controls:** `DM Sans` (`400, 500, 600, 700`, `16px` base)
- **Measurement & VIN/Reference Codes:** Tabular numerals (`font-variant-numeric: tabular-nums`) / monospace strictly for 17-character VINs and reference IDs.

## Structural & Craft Rules (`craft-floor.md`)
- Real documentary photography (`hero-workshop.png`, `repair-before.png`, `repair-after.png`, `workshop-booth.png`) — never CGI wireframe cars or generic mechanic stock art.
- Zero eyebrows/kickers above headings, zero gradient text, zero numbered card badges (`01/02/03`), zero decorative glass blurs, and zero structural emojis.
- Interactive European coverage via Leaflet (`CartoDB Voyager` daylight tiles + crisp SVG pins), authentic Before/After photographic slider, and clean SVG car panel diagram on the Damage step.
