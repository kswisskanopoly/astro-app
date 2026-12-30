# ASTRO security and operations assurance

Last reviewed: 30 December 2026

This runbook records what the repository can verify, what depends on Cloudflare or Meta account settings, and the remaining controls needed before ASTRO is promoted as a production service. The remote D1 migration workflow run #3 completed successfully on 30 December 2026. A production Pages health check documented on 29 December 2026 returned `status: ok`, `database_configured: true` and `database_ready: true`, confirming all ten expected application tables were visible through the Pages Function at that time. This is a focused health check, not a complete production-readiness or security certification or legal opinion.

## Assurance baseline

- OWASP Application Security Verification Standard (ASVS) 5.0.0, using applicable Level 1 controls as a practical baseline.
- OWASP REST Security guidance: validate content types, types, ranges and lengths; reject malformed input; use bounded request bodies and safe output handling.
- Nigeria Data Protection Act 2023 and the NDPC General Application and Implementation Directive (GAID) 2025.
- Cloudflare Pages Functions, D1, WAF rate-limiting and Turnstile platform guidance.

## Controls implemented in the repository

- Strict Content Security Policy and browser security headers in `_headers` and the Pages middleware: scripts and application assets remain same-origin; the Zodiac gallery is allowed to load only the required Google Fonts stylesheet and font origins.
- External JavaScript and CSS assets; keyboard skip navigation and visible focus indicators.
- Server-side input validation, content-type checks and bounded request bodies for public JSON endpoints.
- D1-backed feedback rate limiting: five accepted submissions per 15-minute IP-hash window, with raw visitor IPs not persisted.
- Admin API uses a server-side secret, bearer authentication, no-store responses and no persistent browser token storage.
- Admin dashboard renders untrusted database text through `textContent`, not HTML injection sinks.
- WhatsApp webhook verifies HMAC-SHA256 against the raw request body before parsing; event IDs are deduplicated.
- D1 schema migrations are tested against a disposable SQLite database in CI. `/api/health` checks for all ten expected application tables at runtime and reports `database_ready`; it does not expose database errors or replace a production smoke test.
- Regression tests cover admin authentication, feedback, lead capture, WhatsApp signature verification/retries and static frontend security assumptions.

## Production blockers and risk register

| Priority | Item | Current state | Required closure |
|---|---|---|---|
| Verified | Production D1 schema | Production `/api/health` returned `status: ok`, `database_configured: true` and `database_ready: true` on 29 December 2026; all ten expected tables were visible to the Pages Function. | Preserve the existing binding and database. Repeat the health check after any binding or migration change; separately verify the binding target in Cloudflare and establish backup/restore readiness. |
| Verified | Feedback form abuse prevention | The feedback endpoint enforces a D1-backed limit of five submissions per 15-minute IP-hash window, in addition to same-origin checks, bounded input and a honeypot. | Preserve the application limit and monitor legitimate-user impact; an edge rule or Turnstile may be added as defence in depth, but is not a prerequisite for the current application-level limit. |
| Critical | Public lead abuse prevention | Lead capture now fails closed unless both explicit activation flags are set. The honeypot and duplicate suppression are supplementary, not a true rate limit. | Configure and test the Cloudflare WAF rate-limit rule below or integrate Turnstile. Only then set `ASTRO_LEADS_ENABLED=true` and `ASTRO_LEADS_RATE_LIMIT_CONFIRMED=true` in the Pages environment. |
| Critical | Privacy retention schedule | No fixed retention periods or automated deletion schedule are configured. | The data controller must approve specific retention periods for feedback, enquiries, operational events and webhook IDs; publish them in the notice and implement a reviewed deletion process. Do not invent a retention period in code. |
| Critical | Rights-request contact channel | WhatsApp bot has no staffed inbox or staff notification. | Publish and test a human-monitored contact channel for access, correction, deletion, objection and consent-withdrawal requests before relying on WhatsApp for these requests. |
| High | Admin credential and attribution | One shared `ASTRO_ADMIN_TOKEN`; reviewer attribution is explicitly recorded as a shared administrator. | Set a unique high-entropy secret in Cloudflare only. Limit who receives it, rotate it after suspected exposure, and consider an identity-aware access layer before adding more administrators. Never paste it into chat or Git. |
| High | WhatsApp production connection | Webhook code is implemented, but account configuration and real delivery are unverified. | Verify Meta app mode, webhook subscription, supported Graph API version, phone-number ID, long-lived token, signature secret and live message round-trip. Coexistence is not implemented. |
| High | Payment and subscriptions | No live payment collection or entitlement activation. | Keep payment claims disabled until server-side Paystack initialization, signed webhook verification, transaction verification, idempotency, refund controls and subscription expiry tests are implemented. |
| Medium | Monitoring and recovery | CI is available. A safe D1 export/recovery runbook is documented, but no independent export, Time Travel eligibility check or restore drill is evidenced. | Follow `docs/D1_BACKUP_RECOVERY.md`; verify the database storage version and plan, create an encrypted export, validate it locally and complete a separate non-production restore drill when quota permits. |
| Medium | Content verification | Religious and astronomy content is deliberately cautious; many learning collections remain planned. | Require source notes, review status and a correction path before publishing Quran/Hadith quotations, rulings, calendar claims or supplied Names of Allah. Preserve supplied Names of Allah verbatim. |

## Free Cloudflare WAF rate-limit option

Cloudflare's current Free plan includes one rate-limiting rule. The Free plan rule supports path matching and uses IP as the counting characteristic. If the hostname serving `/api/leads` is on a Cloudflare-managed zone and requests pass through Cloudflare, use the single rule for this endpoint:

1. Open the Cloudflare dashboard and select the zone that serves the deployed ASTRO API.
2. Open **Security → Security rules → Create rule → Rate limiting rules**.
3. Name it `ASTRO public form rate limit`.
4. Match both `/api/leads` and `/api/feedback` paths if the rule expression builder supports an OR condition. If not, prioritize `/api/leads` and use Turnstile or a separate control for feedback. On the Free plan, do not rely on a method filter that the plan does not expose.
5. Count by **IP**.
6. Set the threshold to **5 requests in 10 seconds**.
7. Choose **Block** as the action and save.
8. Test normal form submission and repeated submissions from a controlled test environment. Confirm that legitimate users are not unintentionally blocked.

This rule is an edge control, not an application-level identity system. Shared mobile-network IP addresses can represent multiple legitimate visitors. If ASTRO is served only on a shared `pages.dev` hostname without a zone the owner controls, this zone-level rule may not be available for that hostname. In that case, use Turnstile or a supported application-level control instead. Do not claim this control is active until it is configured and tested in the Cloudflare dashboard.

## Turnstile alternative

Cloudflare Turnstile has a Free plan and can protect forms on sites that are not proxied through Cloudflare. It requires both a public site key in the browser and server-side Siteverify validation with a private secret. A client-only widget is not protection. Add it only after creating the widget for the exact production hostname, storing the secret in Cloudflare Pages secrets, adding server-side validation, and testing expired, replayed, missing and invalid tokens. Do not place the secret in the repository or frontend.

## Deployment target and Cloudflare credentials

This repository is configured as a **Cloudflare Pages** application: `wrangler.toml` declares `pages_build_output_dir`, the D1 Pages binding, and the site uses Pages Functions under `functions/`. The supported production deployment path is the existing Cloudflare Pages Git integration.

Do not attach a separate **Workers Builds** pipeline to this repository and run `npx wrangler pages deploy . --project-name=astro-app` as though it were a Worker deployment. That command calls the Pages API; it does not deploy a Worker script. If no separate Worker runtime is intentionally required, disable/disconnect the duplicate Workers Builds integration for this repository and keep the Pages Git integration. Do not delete the Pages project, its D1 database, or its bindings.

If a distinct Worker is intentionally required in future, it must have a real Worker entry point and use `wrangler deploy`. Cloudflare distinguishes Pages API permissions from Worker deployment permissions: Pages automation requires Pages Write, while deploying an existing Worker requires Workers Editor scoped to that Worker or the Workers product. The Workers Builds management API has its own user-token permissions and build-token flow. Never solve a Pages/Workers target mismatch by granting broad account-wide privileges.

## D1 deployment and verification

The GitHub Actions migration workflow is manual and requires the exact confirmation phrase `APPLY-ASTRO-MIGRATIONS` plus the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Remote migration workflow run #3 completed successfully on 30 December 2026. The production `/api/health` endpoint was then checked and returned `status: ok`, `database_configured: true` and `database_ready: true`. The health function checks that all ten expected application tables are visible to the Pages Function; it does not disclose the database ID or verify backups, data integrity or every application workflow. The separate `docs/D1_BACKUP_RECOVERY.md` runbook documents safe exports, local validation and a non-production restore drill. The database storage version, Time Travel eligibility, independent export and restore drill remain unverified. Maintain these controls:

- Keep the Pages D1 binding named `DB` and verify in Cloudflare that it points to `astro-db`; the health response alone does not reveal the target database identity.
- A Pages binding change requires a redeployment to take effect.
- Repeat `/api/health` after future binding or migration changes and confirm all three values remain healthy.
- Complete a controlled feedback write/read smoke test using synthetic data only.
- Confirm the admin endpoints remain unavailable until the secret is configured.
- Never run destructive SQL or alter existing customer records as part of this checklist.

## Release gates

Do not describe ASTRO as fully production-ready until the Critical items above are closed and verified. A green GitHub Actions run means the repository checks passed; it does not certify legal compliance, production deployment, account configuration, security against all attacks or availability.
