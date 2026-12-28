# ASTRO: YAHAYA ABDULLAHI

**Big App for Many Users** — an accessible Islamic, calendar, astronomy and learning reference project.

## Project vision

ASTRO brings together a planned collection of reference and learning materials:

- **28 Moon Stations** — the traditional lunar-station reference.
- **28 Huruf** — an Arabic-letter learning reference.
- **Quran + Hadith** — sourced religious reference material.
- **5000 Names** — a planned names collection. Any Names of Allah supplied by the project owner must be reproduced exactly as provided.
- **12 Months** — the twelve months of the Hijri calendar.
- **365 Posts** — a daily learning collection.
- **2 Rakats Salat** — prayer-learning material with reliable references.
- **Sun + Moon + Day Ruling Planets** — historical and astronomy-related reference topics, clearly distinguished from scientific predictions and religious rulings.

A feature is available only when implemented and verified. Planned sections are labelled accordingly.

## Current implementation

- Responsive frontend in `index.html`.
- `GET /api/health` — deployment and database-binding status.
- `POST /api/feedback` — validated feedback submission.
- D1 schema in `migrations/0001_initial.sql`.
- No payment collection, premium activation, personal-event predictions, or user accounts are enabled.

## Free-tier deployment

This project is designed for Cloudflare Pages and Cloudflare D1 free tiers. Free-plan limits apply and can change. Do not enable paid services or upgrade plans without the owner's explicit approval.

1. Create a Cloudflare Pages project connected to this GitHub repository.
2. Use the repository root and `.` as the build output directory. No build command is required.
3. Create a D1 database named `astro-db` using the free plan.
4. In Pages > Settings > Functions > D1 database bindings, add binding name `DB` and select `astro-db`.
5. Apply `migrations/0001_initial.sql` in the D1 console, or with Wrangler after installing it locally.
6. Deploy, then open `/api/health`. Confirm `database_configured: true`.
7. Submit a test through the Feedback form and verify that it is stored in D1.

The feedback form will report that storage is not configured until the D1 binding and schema are ready. Never put API keys or secrets in frontend files or Git.

## Responsible use and accuracy

- Quranic text, Hadith references, translations, prayer guidance and religious explanations must be checked against reliable sources.
- Differences in scholarly interpretation should be identified respectfully.
- Astronomy and calendar information must be distinguished from astrology, personal predictions and religious rulings.
- The 28-station list is a traditional reference; the app does not currently calculate the observed lunar station.
- Do not publish personal or sensitive information through the feedback form.
- Names of Allah supplied by the project owner must never be silently edited, substituted or corrected.

## Source

https://github.com/kswisskanopoly/astro-app


## Autonomous business operations

The initial ASTRO operations architecture, agent instructions, workflow definitions, approval matrix, message templates and error-handling policy are documented in [docs/AUTONOMOUS_OPERATIONS.md](docs/AUTONOMOUS_OPERATIONS.md).

The additive D1 schema is in `migrations/0002_operations.sql`. Apply this migration to `astro-db` before using the operational tables. It does not alter the existing feedback table.

**Implementation status:** the repository now includes consent-based `POST /api/leads`, protected `GET /api/admin/ops/summary`, protected `GET /api/admin/approvals`, and protected `PATCH /api/admin/approvals/:id` endpoints. Admin access requires a Cloudflare Pages secret named `ASTRO_ADMIN_TOKEN` (minimum 32 characters); it has not been configured. Migration `0002` must be applied before these endpoints can use their D1 tables. Edge rate limiting and live D1 deployment tests remain outstanding. AI-provider calls, external messaging, automated publishing, payment processing and subscription entitlements are not activated. Never place provider secrets in the frontend or Git.
