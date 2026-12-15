# Garagefy — Product Definition (`PRODUCT.md`)

## What Garagefy Is
Garagefy (`https://garagefy.app`) is an independent automotive body-shop (*carrosserie*) quote comparison marketplace serving drivers in **Luxembourg** and the immediate cross-border regions of **Belgium, France, and Germany**.

## Core Value Proposition
- **For Car Owners:** Upload up to 5 damage photos and vehicle details (`brand`, `licensePlate`, `VIN`) once — completely free and anonymous until choosing a garage. Garagefy dispatches the request to **33 verified small independent body shops** (`21 LU`, `4 BE`, `2 FR`, `6 DE`) and compiles competing repair quotes into one comparison email.
- **For Independent Body Shops:** Each of the 33 small workshops has its own public marketplace profile page (`/garages/:slug`) displaying its verified status, town, street address, map pin, phone number, website, specialties, and an owner claim/update contact option, while receiving qualified photo requests without cold-calling.

## Non-Negotiable Product & Engineering Constraints
- **Four Languages:** Full interactive parity in **English (`en`)**, **French (`fr`)**, **German (`de`)**, and **Luxembourgish (`lb`)**.
- **Quote Request Backend Contract (`POST /api/service-requests`):** Must always collect and submit `name`, `email`, optional `phone`, `carBrand`, 17-character `vin`, `licensePlate`, `notes`, `1–5` JPEG/PNG/WebP `images` (`<= 10MB`), `requestId`, `website` (honeypot), and frontend GDPR `consent`.
- **Privacy Shield:** Customer contact PII is never exposed to garages during quote collection, and raw garage emails are never exposed on public `/api/garages` endpoints.
- **Independent-Only Network:** Exclusively small independent workshops — never large dealer groups or multi-brand chains.
