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

### Frontend
- Responsive static website: `index.html`.
- Four interface languages: English, Hausa, Arabic (right-to-left layout), and French. Some source names and specialist references remain in their original form.
- Location-aware planetary-hours clock: requests device geolocation with customer permission, calculates local sunrise/sunset and 12 unequal planetary hours by day and night, displays the supplied traditional planet classifications, and updates the current-hour countdown. Coordinates remain in the browser session and are not sent to the server. No world-clock city list is included.
- Twelve-sign Western tropical zodiac reference with original SVG symbol artwork, date ranges, traditional/modern ruling-planet notes and short cultural descriptions. Birth-date sun-sign classification runs locally in the browser.
- **ASTRO Lunar Calendar**: live lunar phase, illuminated fraction, lunar age, tropical Moon sign and the current calculated 28 Munazil sector; monthly new-Moon, quarter and full-Moon events with device-local event times; month navigation, downloadable iCalendar (.ics) event export, and English, Arabic, Hausa and French labels. Phase and illumination calculations use the vendored Astronomy Engine locally; the Munazil longitude uses the canonical Meeus Chapter 47 engine. No paid API, API key or external astronomy request is required.
- Customer support entry points and a structured zodiac question handoff to WhatsApp. The website handoff opens WhatsApp; the webhook bot can provide predefined zodiac explanations when its Cloud API configuration is active. No birth date is added to the prefilled message automatically.
- External same-origin styles: `styles.css` for the main site and `covers.css` for the Zodiac gallery. The gallery loads the Amiri typeface from Google Fonts.
- External same-origin interactions: `app.js`.
- **ASTRO Personal Insights**: `numerology.html` provides a private personal dashboard, Pythagorean name-number chart, Life Path/Birth Day/Attitude calculations, Personal Year/Month/Day calendar, and optional side-by-side number comparison. Calculations run in the browser; saving a profile is opt-in and uses this device's local storage only. No birth details are sent to the API.
- Calculation conventions are documented in the module. Automated independent arithmetic cross-checks, known test fixtures, leap-year/date validation, calendar and comparison tests run through `node --test tests/personal-insights.test.mjs` and the dedicated GitHub Actions workflow. Numerology interpretations are labelled as cultural/spiritual reflection, not scientifically validated findings.

- Restricted operations dashboard shell: `admin.html` with `admin.js`; API access still requires the configured administrator token.
- Strict Content Security Policy: scripts and application styles load from the same origin; the Zodiac gallery additionally permits only the required Google Fonts stylesheet and font origins. No inline JavaScript or CSS is required. Geolocation is permitted for this origin only.
- No build command is required.

### Cloudflare Pages Functions (Cloudflare Pages deployment only)

These API routes run only when the site is deployed on Cloudflare Pages with its Functions and D1 configuration. They are not included in the GitHub Pages static deployment. The current public GitHub Pages site therefore does not have these same-origin API routes; its feedback section directs visitors to WhatsApp instead. Do not assume that Cloudflare Pages backend availability makes these routes available on GitHub Pages.

- `GET /api/health` — reports application status, whether the D1 binding exists, and whether all ten expected application tables are present. `database_ready: true` confirms the expected tables are visible to the Pages Function; it does not replace a backup, data-integrity or production smoke-test review.
- `POST /api/feedback` — validates and stores website feedback, with a D1-backed limit of five submissions per IP hash per 15-minute window.
- `POST /api/leads` — accepts contact-consented enquiries; this endpoint remains disabled unless its explicit activation flags are enabled after genuine edge-level rate limiting is configured and tested.
- `GET /api/admin/ops/summary` — protected operational summary.
- `GET /api/admin/approvals` — protected approvals inbox.
- `PATCH /api/admin/approvals/:id` — records one human approval/rejection decision; it does not execute the approved action.
- `GET/POST /api/whatsapp/webhook` — WhatsApp Cloud API verification and signed inbound-message handling, subject to account configuration and production checks.

### D1 migrations
- `migrations/0001_initial.sql` — feedback.
- `migrations/0002_operations.sql` — leads, content queue, tasks, approvals, subscription metadata and operational events.
- `migrations/0003_whatsapp_events.sql` and `migrations/0004_whatsapp_language_preferences.sql` — privacy-minimal WhatsApp webhook deduplication and language preferences.
- `migrations/0005_feedback_rate_limits.sql` — D1-backed feedback rate limiting; stores a one-way IP hash rather than a raw visitor IP.

The repository's CI workflow applies all migrations to a disposable SQLite database and runs the API regression tests. The remote D1 migration workflow run #3 completed successfully on 30 December 2026. A production health check documented on 29 December 2026 returned `status: ok`, `database_configured: true` and `database_ready: true`. These checks establish schema visibility at that time; they do not verify backup/restore readiness, data integrity, every feature, or the exact database identity shown in Cloudflare's binding settings.

### Not yet activated
- No live payment collection or verified Paystack transaction flow.
- No subscription entitlement activation or expiry enforcement.
- No AI-provider integration. A deterministic WhatsApp zodiac helper classifies a supplied sign or birth date and sends a predefined explanation; it requires the existing WhatsApp Cloud API webhook credentials and production configuration.
- No automated content publishing.
- No staffed WhatsApp support inbox or Coexistence support.
- No public customer account system.

## Cloudflare Pages deployment (optional API-enabled deployment)

The Cloudflare Pages instructions below apply only to a Cloudflare Pages deployment. They do not configure or extend the current GitHub Pages site. Keep the two hosting environments and their API availability distinct.


The project is designed for Cloudflare Pages and Cloudflare D1 free tiers. Free-plan limits and platform policies can change. Do not enable paid services or upgrade plans without the owner's explicit approval.

1. Connect this repository to the existing Cloudflare Pages project.
2. Use the repository root and `.` as the build output directory. No build command is required.
3. Confirm the existing D1 binding name is `DB` and it points to `astro-db`.
4. The **Apply ASTRO D1 migrations** workflow is manual and requires the exact confirmation phrase shown in the workflow. The latest documented remote migration run #3 completed successfully on 30 December 2026.
5. Repeat `/api/health` after any future binding or migration change and confirm all three health values remain healthy; also verify the binding target in Cloudflare.
6. A controlled feedback write/read smoke test remains outstanding. When performed, use synthetic test data only and verify the record in D1; do not use real customer personal information.
7. Configure the admin token and WhatsApp secrets only through Cloudflare's secret manager, after reviewing the relevant setup guides.

Never put API keys, tokens or secrets in frontend files or Git. Do not run destructive database changes.

## Security and CI

- `_headers` configures CSP, HSTS, anti-framing, MIME-sniffing protection, referrer policy and browser permissions.
- Admin endpoints require the Cloudflare Pages secret `ASTRO_ADMIN_TOKEN` (minimum 32 characters). It is not configured by repository code and must never be placed in frontend JavaScript.
- Public lead capture is disabled by default. It requires a real edge-level rate limit and explicit `ASTRO_LEADS_ENABLED=true` plus `ASTRO_LEADS_RATE_LIMIT_CONFIRMED=true` configuration before activation. These flags are an owner confirmation, not a substitute for configuring the Cloudflare rule.
- GitHub Actions checks JavaScript syntax, runs regression tests, and applies migrations to a disposable SQLite database.
- A green CI run does not prove that Cloudflare production settings, live D1 migrations, WhatsApp credentials or external payment providers are configured.

## Planetary clock method and responsible use

- Planetary hours are calculated as twelve equal divisions of the actual daylight interval and twelve equal divisions of the following night interval; these are not fixed 60-minute hours.
- The first planetary hour is assigned from the weekday ruler, then follows the traditional Chaldean planetary sequence.
- Sunrise and sunset use a local NOAA-style solar approximation at a standard apparent solar altitude. Observed horizons, terrain and atmospheric conditions can change actual times.
- The influence labels (Mushtari/Jupiter and Zohra/Venus: Excellent; Shams/Sun and Qamar/Moon: Good; Otarid/Mercury: Normal; Zohal/Saturn and Mirrikh/Mars: Unfavourable) are the supplied traditional classifications, not scientifically established effects or religious rulings. This 12-day-hour plus 12-night-hour calculator is planetary hours; it does not claim to implement the distinct traditional eight-period Choghadiya timetable.
- Browser geolocation requires HTTPS and the customer's explicit permission. If permission is not granted, the calculator remains unavailable rather than guessing a location. Coordinates are used locally and are not transmitted to ASTRO. The displayed time zone comes from the device settings, not from GPS or reverse geocoding; customers should check their device time-zone setting when travelling.

## Choghadiya method

- Choghadiya is implemented as a separate 8-period daytime plus 8-period nighttime system (16 periods in a sunrise-to-sunrise cycle), not as planetary hours.
- Day and night each use their own weekday-specific eight-entry sequence. Day periods run sunrise to sunset; night periods run sunset to the following sunrise.
- The seven traditional names are Amrit, Shubh, Labh, Char (also called Chal), Rog, Kaal and Udveg. The interface labels Amrit/Shubh/Labh auspicious, Char neutral, and Rog/Kaal/Udveg traditionally avoided. These are customary classifications, not scientific predictions or religious rulings.
- Published Panchang conventions can vary; ASTRO documents the selected day and night sequences in its source.

## Responsible use and accuracy

- Quranic text, Hadith references, translations, prayer guidance and religious explanations must be checked against reliable sources.
- Differences in scholarly interpretation should be identified respectfully.
- Astronomy and calendar information must be distinguished from astrology, personal predictions and religious rulings.
- The app calculates ASTRO's equal-arc tropical-longitude Munazil sector for the Moon; this is a documented indexing convention, not a measurement of observed stellar asterism boundaries.
- Do not publish personal or sensitive information through the feedback form.
- Names of Allah supplied by the project owner must never be silently edited, substituted or corrected.

## Documentation

- [Privacy notice](privacy.html)
- [Autonomous operations and approval policy](docs/AUTONOMOUS_OPERATIONS.md)
- [WhatsApp Cloud API setup and Coexistence limitations](docs/whatsapp-cloud-api-setup.md)
- [Security and operations assurance / production release gates](docs/SECURITY_AND_OPERATIONS.md)
- [D1 backup and recovery runbook](docs/D1_BACKUP_RECOVERY.md)

## Source

https://github.com/kswisskanopoly/astro-app

## GitHub Pages deployment

The current public project site is deployed from the `main` branch using `.github/workflows/deploy-pages.yml`. This is a static-site deployment: it publishes the frontend files but does not run Cloudflare Pages Functions or connect the site's same-origin `/api/*` routes to D1. Accordingly, API-backed feedback and admin operations are unavailable on this hosting target. The public feedback section provides a WhatsApp contact route instead. The Cloudflare Pages API deployment described above is a separate hosting option and must be independently configured and verified. The workflow assembles the static website into `_site`, verifies the home page, Personal Insights page and their key styles/scripts, then publishes the artifact to the `github-pages` environment. Keep internal navigation and local asset references relative to the project site so they work under `/astro-app/`.
