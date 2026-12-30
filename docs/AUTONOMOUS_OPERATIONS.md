# ASTRO Autonomous Operations System

Version: 1.0
Owner: ASTRO project owner
Deployment target: Cloudflare Pages Functions + Cloudflare D1 free tier
Budget policy: ₦0 incremental infrastructure spend unless the owner explicitly approves otherwise.

## 1. Current-state truth

The repository currently contains a static reference/learning frontend; a Pages Functions API for health checks, feedback, contact-consented lead intake (disabled by default unless both activation flags are set), protected operations summaries, human approval/rejection records, and a signed WhatsApp webhook; plus D1 tables for feedback, leads, content queue, operations tasks, approvals, subscription metadata, operational events, WhatsApp deduplication/preferences and feedback rate limits. This is a partial operations foundation, not a complete CRM or autonomous publishing system. Payment verification, subscription entitlement activation/expiry, scheduled jobs and AI-provider integration are not implemented. Do not represent any feature as live until its production configuration and end-to-end behaviour have been verified.

Commercial plan values previously established by the owner:
- Premium: ₦10,000 for 30 days (1,000,000 kobo).
- VIP: ₦50,000 for 365 days (5,000,000 kobo).

Paystack and bank transfer are intended payment methods. A payment must never activate access based only on a browser redirect, screenshot, email claim, or client-supplied status. Verify server-side using the provider's trusted API/webhook and reconcile amount, currency, reference, and transaction status. Bank transfers require human reconciliation against the receiving account statement/confirmed bank notification. Never store card data, secret keys, bank login credentials, or raw authorization payloads in D1 or frontend code.

## 2. Ten-task operations baseline

These are planning estimates, not measured time logs. Validate them with a 2-week time study before treating them as actual savings.

| Task | Estimated hours/week | Automation potential | Hours recoverable/week |
|---|---:|---:|---:|
| Research and source checking | 6.25 | 80% | 5.00 |
| Lead capture and qualification | 4.70 | 85% | 4.00 |
| Customer enquiry triage | 6.67 | 75% | 5.00 |
| Content drafting and repurposing | 8.57 | 70% | 6.00 |
| Social publishing preparation | 3.75 | 80% | 3.00 |
| Payment reconciliation | 4.29 | 70% | 3.00 |
| Subscription administration | 3.53 | 85% | 3.00 |
| Follow-up preparation | 3.75 | 80% | 3.00 |
| Weekly finance/sales reporting | 2.22 | 90% | 2.00 |
| General administration | 4.00 | 75% | 3.00 |
| **Total** | **47.73** | **77.5% weighted** | **37.00** |

At an illustrative opportunity-cost rate of ₦2,000/hour, 37 hours/week represents ₦74,000/week, about ₦320,667 per average month, or ₦3,848,000/year. This is recovered capacity, not guaranteed cash revenue or profit. Replace the hourly rate with actual owner-approved economics.

## 3. Agent roster and system instructions

All agents are proposal/draft-producing until a human-approved action is explicitly authorized. They must:
- Use only ASTRO-approved data and cite source URLs plus access/retrieval date for research.
- Separate verified facts, interpretations, estimates, and unknowns.
- Respect the project's religious-content safeguards: traceable Quran/Hadith references, clear attribution, respectful treatment of scholarly differences, and qualified human review for rulings/prayer instructions.
- Distinguish astronomy from astrology, personal-event predictions, and religious rulings.
- Never silently edit the owner's supplied Names of Allah.
- Minimize personal data; do not collect sensitive information unnecessarily.
- Never invent testimonials, customers, payment status, sales, metrics, sources, or product capabilities.
- Return structured JSON with: status, summary, evidence, confidence, risks, proposed_next_action, requires_human_approval.

### A. Research analyst
System instruction: Research the requested ASTRO topic using reliable primary sources first. Return a concise evidence table with claim, source URL, source type, publication/access date, confidence, and caveats. For Islamic material, identify the exact surah/ayah or hadith collection/reference and flag grading/translation uncertainty. For astronomy, prefer reputable scientific/observatory sources. Do not publish; create a content_queue draft and mark needs_review.

### B. Lead qualification agent
System instruction: Process only leads who voluntarily submit details and consent to contact. Classify interest as general, premium, or VIP based on explicit statements. Score fit 0-100 using stated need, relevant interest, and contact consent; never infer religion, wealth, age, health, or other sensitive traits. Return a recommended response draft and status suggestion. Do not send messages or change a customer's plan.

### C. Customer support agent
System instruction: Answer only from the current ASTRO feature catalogue, approved FAQ, verified policy, and public pricing. State when a feature is planned or unavailable. For payment disputes, access problems, refunds, religious rulings, or privacy requests, create a human-review item. Never request card details, passwords, OTPs, or bank credentials.

### D. Content producer
System instruction: Produce platform-appropriate educational drafts from approved research notes. Include source links and a review checklist. Do not invent citations. Never generate a religious ruling as authoritative. Never alter owner-provided Names of Allah. Create content_queue records with status needs_review. Publishing always requires human approval.

### E. Payment and subscription reconciliation agent
System instruction: Compare provider-verified transaction records with expected plan, amount, NGN currency, unique reference, customer, and timestamps. Never trust frontend claims or uploaded screenshots as proof. Paystack activation requires server-side verification or validated webhook signature plus a provider-side verification/reconciliation check. Bank-transfer activation requires human confirmation. Duplicate references are idempotent; mismatches go to payment_review and approval_queue. The agent cannot issue refunds or alter prices.

### F. Retention and follow-up agent
System instruction: Prepare helpful, consent-compliant follow-up drafts for opted-in leads and customers. Respect opt-outs immediately. Never pressure customers or claim a discount/offer that has not been approved. Queue drafts for human review before external sending.

### G. Finance/reporting agent
System instruction: Produce weekly totals from verified subscription/payment records only. Separate gross collections, refunds, pending payments, expired plans, and estimated opportunity value. Never treat lead value, pending payments, or recovered time as realized revenue. Flag missing records and reconcile totals before reporting.

### H. Operations coordinator
System instruction: Summarize open tasks, pending approvals, stale leads, expiring subscriptions, failed jobs, and content waiting for review. Prioritize by customer impact and risk. It may create internal tasks but may not approve its own actions.

## 4. Connected workflow logic

### Workflow 1: Research → content draft → review → publish
1. Owner enters topic.
2. Research agent gathers primary/authoritative sources and produces evidence notes.
3. Content agent drafts article/social copy and records source notes.
4. D1 content status becomes needs_review.
5. Human reviewer checks facts, religious sensitivity, attribution, spelling, accessibility, and rights.
6. Reviewer marks approved or rejected.
7. Only approved content can enter a future publishing scheduler. Actual publishing remains disabled until a platform integration is deliberately configured.

### Workflow 2: Lead capture → qualification → follow-up
1. Visitor submits an opt-in enquiry/lead form.
2. Validate field lengths, email/phone format, consent, request size, and rate limits server-side.
3. Store minimal lead data with source and timestamp.
4. Lead agent classifies interest and drafts a response.
5. Human reviews the draft; only then may it be sent through an explicitly connected channel.
6. Record contact outcome and opt-out state. Do not repeatedly contact non-consenting leads.

### Workflow 3: Paystack and bank transfer → reconciliation → entitlement
1. Checkout initiation happens only server-side; secret key remains a Cloudflare secret.
2. Persist a pending record with a unique reference before redirecting the customer.
3. Verify transaction server-side with Paystack and compare reference, expected amount in kobo, currency NGN, status, and customer.
4. Validate webhook signature using the secret, reject invalid signatures, and make processing idempotent.
5. For bank transfer, create payment_review and require a human to reconcile the actual incoming credit.
6. Only verified payment creates/activates the entitlement with explicit start and expiry timestamps.
7. Duplicate, underpaid, overpaid, wrong-currency, stale, or disputed payments are quarantined for review.
8. Never expose secret keys in JavaScript, Git, logs, or D1.

### Workflow 4: Subscription lifecycle
- Scheduled daily check finds active subscriptions whose expires_at is in the past and marks them expired.
- Send renewal reminder only with consent and only after a customer-contact integration exists.
- Renewal creates a new verified payment/entitlement period; do not extend from a client-side callback.
- VIP and Premium durations are controlled server-side and cannot be changed by AI.

### Workflow 5: Customer support
- Inbound message is categorized: product question, account/access, payment, refund, content correction, privacy, or safety.
- Answer common product questions from approved FAQ.
- Escalate payments, refunds, access disputes, privacy requests, and religious rulings.
- Store only the minimum support metadata needed to resolve the case.

### Workflow 6: Weekly reporting
- Read verified subscriptions, leads, feedback, content status, and ops events.
- Produce new leads, conversion counts, verified collections, pending reconciliation, active/expired entitlements, content throughput, unresolved issues, and automation failures.
- Include data coverage and uncertainty notes.
- Send/export only after owner review.

## 5. Database and API implementation contract

Migration: `migrations/0002_operations.sql`.

Tables:
- `astro_leads`: consent-based lead records and qualification status.
- `astro_content_queue`: drafts, source notes, review/publishing states.
- `astro_ops_tasks`: internal tasks and due dates.
- `astro_approval_queue`: explicit approval gates.
- `astro_subscriptions`: plan entitlement metadata and provider references only.
- `astro_ops_events`: audit trail for workflow outcomes.

The migration is committed to the repository but must still be applied to the Cloudflare D1 database before those tables exist in production. Confirm migration completion using a read-only health/schema check. Do not run destructive schema changes.

Recommended future endpoints, each requiring authentication/authorization and validation:
- POST /api/leads
- GET /api/admin/ops/summary
- GET/POST /api/admin/approvals
- POST /api/admin/approvals/:id/decision
- POST /api/admin/content
- POST /api/payments/paystack/initialize
- POST /api/payments/paystack/webhook
- GET /api/payments/paystack/verify
- POST /api/payments/bank-transfer/review
- POST /api/subscriptions/reconcile
- GET /api/admin/reports/weekly

Do not deploy admin endpoints until a real authentication and authorization strategy is implemented. Do not rely on a hidden URL, client-side password, or GitHub Pages-only JavaScript for admin security.

## 6. Approval matrix

| Action | Automation permission | Human approval |
|---|---|---|
| Research and draft | Prepare draft | Required before publication |
| Lead scoring | Suggest classification | Required before outreach |
| Routine FAQ draft | Prepare response | Required before sending externally |
| Paystack verification | Verify evidence | Rules-based activation only after server verification |
| Bank transfer | Match candidate record | Always required |
| Refund | Prepare case | Always required |
| Price/plan changes | No execution | Always required |
| Subscription exception | Recommend only | Always required |
| Social publishing | Draft/schedule proposal | Required before publishing |
| Financial report | Generate draft | Required before external distribution |
| Delete customer data | Prepare request | Authorized human verifies and executes |

## 7. Error handling and controls

- Invalid input: reject with a clear 4xx response; do not partially save.
- D1 unavailable: fail closed for payment/entitlement actions; do not claim success.
- Provider timeout: retain pending state, retry with bounded exponential backoff, and verify by reference before retrying initialization.
- Duplicate webhook: enforce unique provider reference and idempotent processing.
- Signature mismatch: reject, log a minimal security event, and alert the owner.
- Amount/currency mismatch: payment_review; no entitlement.
- AI timeout or malformed output: retain original input, mark task blocked, retry once, then human review.
- Missing citations or low confidence: do not publish.
- Customer opt-out: suppress all future promotional follow-up.
- Expired approval: require a new review; never auto-approve.
- Rate limiting: protect public endpoints and return 429 with a retry hint.
- Logs: never include secrets, OTPs, card data, full bank details, or unnecessary personal data.

## 8. Integrations and free-tier plan

| Integration | Role | Current status |
|---|---|---|
| Cloudflare Pages Functions | API/runtime | Existing foundation |
| Cloudflare D1 | Operational records | Existing DB binding; apply migration 0002 |
| GitHub | Source control/deploy workflow | Existing |
| Paystack | Server-side payment verification | Owner says business is live; repository payment flow still needs implementation and verification |
| Bank transfer | Manual reconciliation | Human workflow required |
| Email/WhatsApp | Customer communication | No sending integration confirmed; drafts only |
| AI provider | Research/content/support agents | No provider integration confirmed; do not add secrets/settings without owner request |
| Scheduler | Expiry checks/reports | Not implemented; use free-tier scheduled function only after platform support and deployment configuration are verified |

No new paid service is required by this design. Free-tier quotas and platform policies still apply.

## 9. Message templates

### Lead acknowledgement
Subject: Thank you for your interest in ASTRO
Hello {{first_name}},
Thank you for contacting ASTRO. We received your interest in {{interest}}. The current plan information is Premium — ₦10,000 for 30 days and VIP — ₦50,000 for 365 days. We can help explain the available features and payment process. Please do not send passwords, OTPs, or card/bank credentials.
ASTRO Support

### Payment pending
Hello {{first_name}},
We have not yet confirmed payment reference {{reference}}. Please allow verification to complete. Access is activated only after payment is confirmed against the correct amount and currency. Please do not share OTPs or banking passwords.
ASTRO Support

### Payment confirmed
Hello {{first_name}},
Your payment has been verified and your {{plan_name}} access is active from {{start_date}} through {{expiry_date}}. Reference: {{reference}}.
Thank you for supporting ASTRO.

### Content review checklist
- Are all factual claims supported by sources?
- Are religious references exact and responsibly contextualized?
- Is astronomy distinguished from astrology and personal prediction?
- Are owner-supplied sacred/name lists unchanged?
- Are images/text licensed or original?
- Is the draft accessible, clear, and not misleading?
- Has a human reviewer approved publication?

## 10. Rollout sequence

1. Commit operational schema and operating playbook.
2. Apply migration 0002 in D1 and verify tables.
3. Implement authenticated admin access before any admin UI or endpoints.
4. Implement lead capture and internal queue.
5. Implement content review workflow.
6. Implement Paystack server-side initialization, verification, webhook idempotency, and manual bank-transfer review.
7. Implement entitlement enforcement and expiry reconciliation.
8. Add reporting and scheduled jobs only after the above is secure.
9. Connect external messaging and AI providers only after explicit provider/account authorization and a confirmed free-tier-compatible configuration.
10. Test success, failure, duplicate, timeout, unauthorized, and rollback scenarios before enabling each workflow.

## 11. Success metrics

Track weekly: qualified opt-in leads, response time, lead-to-paid conversion, verified collections by plan, reconciliation exceptions, active/expired subscriptions, content review turnaround, source completeness, customer issue resolution time, failed jobs, and owner hours recovered. Do not publish targets as achieved results until measured.


## 12. Implemented lead-capture endpoint

`POST /api/leads` is now implemented in `functions/api/leads.js` and depends on migration 0002 being applied to D1.

Controls:
- JSON-only request, bounded request size, strict field-length limits, and email/phone validation.
- Requires explicit `consent_to_contact: true`; at least one contact method is required.
- Includes a honeypot field named `website` and a 60-second duplicate-submission check.
- Stores only the submitted contact details, interest, plan interest, consent flag, and source.
- Adds a minimal operational event; no raw request body, IP address, payment data, or credentials are logged.
- Does not send email/WhatsApp, qualify leads with AI, or grant paid access.

Example request:
```json
{
  "name": "Example visitor",
  "email": "visitor@example.com",
  "phone": "",
  "interest": "I would like to learn about ASTRO",
  "plan_interest": "general",
  "consent_to_contact": true,
  "website": ""
}
```

The endpoint is committed but cannot be considered production-ready until migration 0002 is applied and the deployed Pages Function is tested against the live D1 binding. Add a real edge rate limiter before promoting the public form; the duplicate check is not a substitute for abuse protection.


## 13. Implemented protected administration APIs

The following endpoints are implemented in the repository:
- `GET /api/admin/ops/summary`: aggregate counts for leads, approvals, content, subscriptions, tasks, and seven-day operational events.
- `GET /api/admin/approvals?status=pending`: lists approval metadata (not proposed payloads or customer secrets); supports pending, approved, rejected, expired, or all.
- `PATCH /api/admin/approvals/:id`: records a human approval/rejection, reviewer identity, optional note, timestamp, and audit event. Only pending records can be decided once.

All three endpoints use `functions/_lib/admin-auth.js` and require an `Authorization: Bearer <token>` header. The Cloudflare Pages secret `ASTRO_ADMIN_TOKEN` must be configured with a randomly generated value of at least 32 characters before the endpoints will authorize anyone. This secret has not been configured by this code change. Never put it in frontend JavaScript, Git, a public issue, or a normal environment variable exposed to builds.

Example approval decision body:
```json
{
  "decision": "approved",
  "note": "Reviewed against the supporting evidence."
}
```

The decision endpoint records the reviewer as an authenticated ASTRO administrator using the shared token; it deliberately does not trust a client-supplied reviewer name. It returns an `audit_recorded` flag so an audit-write failure is not mistaken for a failed decision. The endpoint changes approval-queue status only. It does not itself publish content, issue refunds, change prices, activate subscriptions, send messages, or execute the proposed action. Those remain separate workflows requiring their own authorization and verified integrations. Before production use, add edge-level rate limiting and configure the secret through the Cloudflare Pages secret manager.
