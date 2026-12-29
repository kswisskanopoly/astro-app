# Connect the ASTRO WhatsApp bot

The website's WhatsApp button opens a direct chat with **+234 903 303 0292**:

https://wa.me/2349033030292

The automated bot is implemented as a Cloudflare Pages Function at:

`/api/whatsapp/webhook`

A `wa.me` link alone cannot run an automated bot. The webhook must be deployed on the Cloudflare Pages project that serves the Pages Functions and has the ASTRO D1 binding.

## 1. Meta WhatsApp Cloud API requirements

In Meta for Developers:

1. Create or select a Meta app and add the WhatsApp product.
2. Confirm the number's eligibility and choose the correct onboarding route before connecting it. **Do not use ordinary Cloud API phone-number registration for a number that is currently active in the WhatsApp Business mobile app.**
3. Obtain the WhatsApp Phone Number ID and a valid access token.
4. Locate the app secret in the Meta app settings.
5. Choose a private webhook verification token. Use a long random value and keep it secret.
6. Configure the webhook callback URL after the Cloudflare Pages deployment is live:
   `https://YOUR-CLOUDFLARE-PAGES-DOMAIN/api/whatsapp/webhook`
7. Enter the same verification token and subscribe the WhatsApp webhook to the `messages` field.

Use the Cloudflare Pages domain that actually runs the Functions. A GitHub Pages `github.io` site cannot execute this webhook function.

## 2. Cloudflare Pages variables and secrets

In the ASTRO Cloudflare Pages project, open **Settings → Variables and Secrets** and add these for the Production environment. Add them to Preview too only if you intend to test the bot from preview deployments.

| Name | Type | Purpose |
| --- | --- | --- |
| `WHATSAPP_VERIFY_TOKEN` | Secret | Must exactly match the token entered in Meta's webhook setup |
| `WHATSAPP_APP_SECRET` | Secret | Meta app secret used to validate webhook signatures |
| `WHATSAPP_ACCESS_TOKEN` | Secret | Token used to send WhatsApp messages |
| `WHATSAPP_PHONE_NUMBER_ID` | Variable | Meta's WhatsApp Phone Number ID, not the public phone number |
| `WHATSAPP_GRAPH_API_VERSION` | Variable | A currently supported version from Meta's Graph API documentation, in the form `vNN.N` |

Never put these values in source code, commit them to GitHub, or paste them into a chat message.

## 3. Database migration

The webhook uses the existing D1 binding `DB` and the new migration:

`migrations/0003_whatsapp_events.sql`

Apply that migration to the production `astro-db` database before enabling the webhook. It stores only provider message IDs and timestamps for duplicate-event protection; it does not store message text or phone numbers.

The migration has passed the repository's disposable SQLite migration checks. That is not proof that the production D1 database has been migrated.

## 4. Bot behaviour

The first inbound greeting or `MENU` returns a numbered menu:

- 1 — About ASTRO
- 2 — Moon stations and Hijri calendar
- 3 — Arabic 28 Huruf
- 4 — Quran and Hadith references
- 5 — Daily learning and the Names collection
- 6 — Contact the ASTRO team

The bot gives cautious educational information, does not issue religious rulings or personal-event predictions, and points people to the ASTRO website. This is currently a rule-based automated information bot, not a generative AI assistant. A staffed human-support inbox, notifications and handoff workflow are not implemented; the bot must not promise a team follow-up.

## 5. Verification checklist

- [ ] Cloudflare Pages deployment includes `functions/api/whatsapp/webhook.js`.
- [ ] Production D1 migration `0003_whatsapp_events.sql` is applied.
- [ ] All five environment values above are configured in the correct Cloudflare environment.
- [ ] Meta accepts the callback URL and verification token.
- [ ] The WhatsApp webhook is subscribed to `messages`.
- [ ] Send `hello` from a separate WhatsApp account and confirm the ASTRO menu reply.
- [ ] Send `2` and confirm the Moon Stations response.
- [ ] Confirm duplicate webhook deliveries do not send duplicate replies.

Meta controls WhatsApp account eligibility, phone-number registration, token permissions, API version availability and any applicable messaging charges. Those account-side steps cannot be completed from the public `wa.me` link.

## 6. Important: existing WhatsApp Business app numbers (Coexistence)

If the ASTRO number is already active in the WhatsApp Business mobile app and you want to keep using that app, stop before any ordinary Cloud API phone-number registration or migration step. Do not delete the account, unregister the number, or request an SMS/voice registration code as part of the standard API onboarding flow.

Keeping the same number in the WhatsApp Business app while also connecting it to the Cloud API requires Meta's WhatsApp Business app onboarding / Coexistence flow through an eligible Meta Solution Partner or Tech Provider. Eligibility is determined during Meta's supported Embedded Signup process; country availability alone does not guarantee that an individual number qualifies. Back up important chats before any approved onboarding and review the feature limitations and data-sharing prompts shown by Meta and the provider.

**The current ASTRO webhook is not Coexistence-ready.** It handles standard inbound `messages` events only. It does not yet implement the additional Coexistence session-logging, history-sync or app-state events that may be required by the selected onboarding flow. Do not enable Coexistence or treat this bot as production-ready for an app-linked number until those event handlers, tests and provider requirements have been implemented and verified.

The Meta account setup also cannot be completed by editing this repository. It requires the account owner to sign in, review the app and business details, and approve any account-level prompts. Never share passwords, one-time codes, access tokens or app secrets in chat or source control.
