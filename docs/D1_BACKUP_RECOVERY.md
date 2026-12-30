# ASTRO D1 backup and recovery runbook

Last reviewed: 30 December 2026

This runbook covers the existing Cloudflare D1 database configured as `astro-db` (Pages binding `DB`). It is deliberately non-destructive. No production restore, data deletion, database replacement or credential change is authorized by this document.

## 1. Recovery model and limits

ASTRO uses Cloudflare D1. For databases on D1's production storage subsystem, Cloudflare Time Travel is enabled automatically and does not require a scheduled backup job. On the Workers Free plan, the documented point-in-time recovery window is **7 days**; the paid-plan window is 30 days. The actual storage subsystem and account plan for this particular database have not yet been independently verified. Do not assume the 7-day Time Travel feature is available until the database reports `version: production`.

Time Travel is a short-window recovery mechanism, not a long-term archive. Keep an independently stored SQL export for disaster recovery and migration testing. An export may contain personal data; treat it as confidential, encrypt it at rest and in transit, restrict access, and delete it according to the owner's approved retention policy.

Official references:
- [D1 Time Travel and backups](https://developers.cloudflare.com/d1/reference/time-travel/)
- [D1 import and export](https://developers.cloudflare.com/d1/best-practices/import-export-data/)
- [D1 CLI commands](https://developers.cloudflare.com/d1/cli-commands/)

## 2. Pre-flight checks (read-only)

Run from a trusted local checkout with Wrangler authenticated to the correct Cloudflare account. Never paste API tokens into commands, chat, screenshots or Git.

```sh
npx wrangler d1 info astro-db
npx wrangler d1 time-travel info astro-db
```

Record, in the restricted operations log:
- UTC time of the check;
- database name and the database ID shown by Cloudflare (do not publish it);
- reported storage `version`;
- account plan and available Time Travel retention;
- operator and repository commit.

If the version is not `production`, stop and consult the current Cloudflare documentation for the applicable legacy backup mechanism. Do not attempt a Time Travel restore.

## 3. Create a manual SQL export

Use a trusted machine with encrypted disk storage and sufficient free space. Confirm the account and database identity before running the export.

```sh
mkdir -p ./private-backups
npx wrangler d1 export astro-db --remote --output=./private-backups/astro-db-UTC_TIMESTAMP.sql
```

Replace `UTC_TIMESTAMP` with a sortable UTC timestamp such as `2026-12-30T120000Z`. Do not commit the export to Git or upload it to a public issue, chat or shared repository.

After export:
1. Confirm the command completed successfully and the file is non-empty.
2. Record file size, SHA-256 checksum, UTC timestamp and source database identity in a restricted inventory (not in the public repository).
3. Encrypt the export using an approved encrypted storage location; verify that access is limited to the project owner and explicitly authorized operators.
4. Keep the export separate from the production account where practical.
5. Apply the retention period approved by the data controller. Until one is approved, do not create an automated deletion job or claim a retention period.

Example checksum commands:

```sh
sha256sum ./private-backups/astro-db-UTC_TIMESTAMP.sql
```

## 4. Safe validation without touching production

A basic integrity review can be performed against a local SQLite copy of the export on a trusted machine. Use an isolated environment, do not expose the export through a web server, and do not upload it to third-party tools.

If SQLite is installed:

```sh
sqlite3 ./private-backups/astro-db-UTC_TIMESTAMP.sqlite
```

For a SQL export, create a local database and import the file:

```sh
sqlite3 ./private-backups/astro-db-validation.sqlite < ./private-backups/astro-db-UTC_TIMESTAMP.sql
sqlite3 ./private-backups/astro-db-validation.sqlite 'PRAGMA integrity_check;'
sqlite3 ./private-backups/astro-db-validation.sqlite '.tables'
```

Expected integrity result: `ok`. Confirm the ten expected application tables are present:
- `feedback`
- `astro_leads`
- `astro_content_queue`
- `astro_ops_tasks`
- `astro_approval_queue`
- `astro_subscriptions`
- `astro_ops_events`
- `astro_whatsapp_events`
- `astro_whatsapp_preferences`
- `astro_feedback_rate_limits`

Do not publish row contents or personal data in validation logs. A successful local integrity check is not a full application restore test.

## 5. Non-production restore drill

A complete restore drill must use a **separate, explicitly identified non-production D1 database**, never the production `astro-db` database.

1. Confirm the account's D1 database quota and free-tier allowance before creating a temporary database. Do not upgrade or incur charges.
2. Create a separate database with a clear name such as `astro-db-restore-test`, only if permitted within the free allowance.
3. Keep its database ID separate from the production ID. Never change the production Pages binding.
4. Import a sanitized export or synthetic fixture where possible. If the backup contains real personal data, use the local validation route instead unless a privacy-reviewed test environment is approved.
5. Verify schema, migration compatibility, application queries and health checks against the test database only.
6. Record the result, limitations and cleanup approval. Delete the temporary test database only after confirming it is not production and that no needed evidence remains.

If a separate D1 database cannot be created without a paid upgrade or quota risk, do not create it. Use local SQLite validation and document that a remote restore drill remains outstanding.

## 6. Production incident recovery: controlled escalation only

Cloudflare Time Travel restore overwrites the target database in place. Data written after the selected recovery point may be lost. Therefore:

- Do not run `wrangler d1 time-travel restore astro-db` as a routine test.
- First preserve a fresh export of the current state, if the database is accessible.
- Identify the incident window in UTC and obtain the closest valid bookmark using the documented read-only Time Travel info command.
- Compare the expected recovery point with the incident timeline and determine what newer legitimate writes would be lost.
- Obtain explicit incident-owner approval for the exact production database, recovery timestamp/bookmark and expected data-loss window.
- Perform the restore only through an authorized operator following Cloudflare's current documented confirmation process.
- Record the returned bookmark and previous bookmark securely. Cloudflare documents that the previous bookmark can be used to undo a restore.
- Re-run the production health check, validate critical workflows, review logs and communicate the incident outcome.
- If uncertainty remains, stop and escalate to Cloudflare support rather than guessing.

Never put a production restore command with a live bookmark into an unattended CI workflow.

## 7. Recovery verification checklist

- [ ] Production database identity confirmed against the Cloudflare D1 binding.
- [ ] Storage version and applicable Time Travel retention confirmed.
- [ ] Manual export completed and checksum recorded.
- [ ] Export stored encrypted and access-restricted.
- [ ] Local SQLite integrity check passed.
- [ ] Ten application tables verified in the validation copy.
- [ ] Non-production restore drill completed, or its blocker documented.
- [ ] Production restore procedure reviewed without executing it.
- [ ] Data retention period approved by the data controller.
- [ ] Human-monitored privacy contact channel verified.

## 8. Current ASTRO status

As of this review, repository history documents a successful D1 migration workflow and a prior production `/api/health` result reporting `status: ok`, `database_configured: true` and `database_ready: true`. These checks establish application schema visibility at that time; they do **not** prove the current D1 storage version, Time Travel availability, existence of an independent export, export integrity, restore readiness or backup retention.

No backup or restore has been executed by adding this runbook. No production data has been changed.
