# Garagefy — Project Summary

**Garagefy** is a body-shop repair quote comparison platform for drivers in Luxembourg. A driver uploads damage photos and vehicle information once, Garagefy emails certified Luxembourg garages anonymously on their behalf, automatically captures garage replies, and sends the driver one consolidated quote comparison email.

---

## Live URLs & Repository

- **Web App (Frontend — Netlify):** https://garagefy.app (and https://www.garagefy.app)
- **Backend API (FastAPI — Render):** https://garagefy-1.onrender.com (Health check: `GET /health`)
- **GitHub Repository:** https://github.com/alwahis/Garagefy
- **Production Branch:** `fresh-garagefy`

---

## Architecture & Tools

| Layer | Technology / Service | Purpose |
|---|---|---|
| **Frontend** (`frontend/`) | React 18, Chakra UI, React Router, Axios | Multilingual UI (`EN`, `FR`, `DE`, `LB`), `/fix-it` quote form, legal & 404 pages |
| **Frontend Hosting & DNS** | Netlify + Netlify DNS (`garagefy-app-8zts3`) | Hosts `garagefy.app`, SSL, security headers, and DNS (`DKIM`, `SPF`, `DMARC`, `MX`) |
| **Backend API & Jobs** (`backend/`) | Python, FastAPI, Uvicorn, APScheduler | Validation, rate limiting, Svix webhook verification, background email dispatch & 1-min jobs |
| **Backend Hosting** | Render (`Garagefy-1`) | Hosts the FastAPI service & background scheduler |
| **Database** | Baserow REST API | Operational tables: `Fix it` (33 small independent garages), `Customer details`, and `Received Email` (dynamic field IDs) |
| **Media CDN** | Cloudinary | Stores uploaded vehicle damage photos and returns HTTPS URLs |
| **Email (Send & Receive)** | Resend (EU `eu-west-1`) | Outbound emails & inbound MX receiving (`info@garagefy.app`) + `email.received` webhook |

---

## Deployed Pull Requests (`fresh-garagefy`)

- **PR #2 (`decc665`):** Fixed `/api/api/` double route prefixes, `request_id` filtering, `X-Admin-Key` auth guard, Baserow field normalization, preserving Cloudinary URLs in `Sent Emails`, `.gitignore` / `.env.example`, removed `backend/garagefy.db`, and completed EN/FR/DE/LB UI translations & fixes.
- **PR #3 (`a7dc761`):** Added admin-only `POST /api/fix-it/garages/import` bulk garage import endpoint and imported 13 verified Luxembourg body shops.
- **PR #4 (`3c78723`):** Replaced Microsoft Graph / Outlook IMAP with Resend HTTPS API (`email_service.py`, `email_monitor_service.py`) and added `POST /api/webhooks/resend`, `POST /api/fix-it/test-email`, and `GET /api/fix-it/inbox-recent`.
- **PR #5 (`942b098`):** Backend production hardening — server-side file/field validation, per-IP rate limiting, honeypot, admin `testRecipient` mode, Svix HMAC-SHA256 webhook verification, security headers, conditional `/docs` & prod CORS, HTML escaping in emails, PII log scrubbing, and removed unused `msal` / `psycopg2-binary`.
- **PR #6 (`5b9b1be`):** Frontend production hardening — Privacy Policy, Terms, Imprint, 404 page, Footer, `robots.txt`, `sitemap.xml`, Open Graph metadata, accessible zoomable viewport, `<html lang>` sync, keyboard-accessible photo upload, phone validation, 60s Axios timeout, contrast & mobile navbar fixes, and Netlify `[[headers]]`.
- **PR #7 (`3887d66`):** Dynamic Baserow field ID resolution (`baserow_service.py`) + admin `GET /api/fix-it/schema`.
- **PR #8 (`c714906`):** Added admin delete endpoints (`DELETE /api/fix-it/garages/{row_id}`, `DELETE /api/fix-it/received-emails/{row_id}`) and cleaned up old test rows.

---

## Environment Variables (Names Only)

Configure these in Render / local `backend/.env` (never commit `.env` files or secrets):

- `ENVIRONMENT` (`production` or `development`)
- `ADMIN_API_KEY` (required in `X-Admin-Key` header for admin routes)
- `RESEND_API_KEY`
- `RESEND_WEBHOOK_SECRET`
- `EMAIL_ADDRESS` (`info@garagefy.app`)
- `EMAIL_SENDER_NAME` (`Garagefy Quote Service`)
- `BASEROW_URL` (`https://api.baserow.io`)
- `BASEROW_API_TOKEN`
- `BASEROW_DATABASE_ID`
- `BASEROW_TABLE_CUSTOMER_DETAILS`
- `BASEROW_TABLE_FIX_IT`
- `BASEROW_TABLE_RECEIVED_EMAIL`
- `BASEROW_TABLE_QUOTES`
- `BASEROW_TABLE_SERVICE_REQUESTS`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Frontend (`frontend/.env` / Netlify build env):
- `REACT_APP_API_URL` (`https://garagefy-1.onrender.com`)
