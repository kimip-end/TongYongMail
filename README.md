# TongYongMail V3

**Release:** `v3.0.0`
**Production:** `https://mail.abzmh.top`
**Worker:** `abzmh-email`
**Email domain:** `abzmh.top`

TongYongMail is a reusable email-receiving and mailbox-management service built on Cloudflare Workers and D1. Instance-specific values are kept outside the committed source so the project can be restored on another computer or deployed to another domain without editing application code.

## Current production status

- V3.0.0 deployed successfully on 2026-12-13.
- Worker health endpoint returned `success: true` and `database: true`.
- A real external email was received and its content displayed successfully.
- Cron trigger: `*/15 * * * *`.
- The global 25-message retention policy is implemented in code; the dedicated over-limit stress test was intentionally skipped.

## Retention policy

Two independent cleanup rules are active:

1. **Age limit:** delete emails older than 48 hours.
2. **Global count limit:** retain at most 25 emails across all mailboxes combined. When a new email arrives, the system trims the existing set to 24 before storing the new email. The scheduled cleanup trims to 25. Oldest received emails are removed first, and their associated raw MIME chunks are deleted with them.

Both rules remain enabled. The scheduled Worker runs every 15 minutes. There is no D1 database-size query or database-capacity reclamation policy in this release.

## Architecture

- Cloudflare Workers handles the web application and inbound email event.
- Cloudflare D1 stores mailbox metadata, email metadata, and raw MIME chunks.
- `postal-mime` parses RFC 822/MIME messages.
- A single email is limited to 10 MiB.
- The admin UI displays the total message count across all mailboxes as `X / 25`.
- HTML email content is isolated in a sandboxed iframe; remote images require user action.

## Quick start (Windows PowerShell)

Requirements: Node.js 22 LTS, Git, and access to the target Cloudflare account.

```powershell
git clone <repository-url>
cd TongYongMail
npm.cmd ci
npx.cmd wrangler login
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup.ps1
```

Create your local instance configuration from the template and edit it:

```powershell
Copy-Item .\config\instance.example.json .\config\instance.local.json
notepad .\config\instance.local.json
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\generate-config.ps1
Copy-Item .\.dev.vars.example .\.dev.vars
notepad .\.dev.vars
npm.cmd run check
npm.cmd run dev
```

`config/instance.local.json`, `.dev.vars`, and generated `wrangler.jsonc` are intentionally ignored by Git. Never commit secrets or machine-specific settings.

## Deploy a new instance

1. Create a Worker and a **new, dedicated D1 database** in the intended Cloudflare account.
2. Copy `config/instance.example.json` to `config/instance.local.json`; set the Worker name, site hostname, email domain, D1 name, and D1 ID.
3. Generate `wrangler.jsonc` with `scripts/generate-config.ps1`.
4. For a brand-new empty D1 only, initialize it with `local-schema.sql`. Existing databases must use reviewed, numbered migrations.
5. Set a unique Worker secret: `npx.cmd wrangler secret put ADMIN_KEY --name <worker-name>`.
6. Run `npm.cmd run check`, then `scripts/deploy.ps1`. Verify the displayed target and type `DEPLOY` only when it is correct.
7. Configure Cloudflare Email Routing/MX to deliver to the intended Worker.
8. Bootstrap the admin account, change the initial password, check `/health`, and send a real message from an external provider.

The deploy script blocks the production Worker/database names by default. Updating the existing production instance requires the explicit `-AllowProductionTarget` switch and a second confirmation. Do not use a reset script as a deployment step.

See [DEPLOY.md](DEPLOY.md) for the full procedure and safety checklist.

## Reporting security issues

Do not include real email addresses, message contents, credentials, API tokens, or other private data in public issues or pull requests. For suspected vulnerabilities, use GitHub's private vulnerability reporting feature in the repository Security tab when available. Rotate any credential that may have been exposed; deleting it from the current branch does not remove it from Git history.

## Repository safety

Never commit `.dev.vars`, `.env`, `config/instance.local.json`, generated `wrangler.jsonc`, `.wrangler/`, `node_modules/`, local database files, backups, or credentials. The committed `config/instance.example.json` and `.dev.vars.example` contain placeholders only.

## Main capabilities

- Admin bootstrap, login, forced initial password change, and password updates.
- Create and delete mailboxes.
- Browse received mail, headers, HTML/plain-text content, attachments, and `.eml` downloads.
- Store raw MIME data in D1 chunks.
- Independent 48-hour retention and global 25-email cap.
- 15-minute scheduled cleanup.
- Per-instance Cloudflare configuration generated from a local-only instance file.

## License status

This repository is public for inspection, but it currently has no open-source license (`UNLICENSED` in `package.json`). Public visibility alone does not grant permission to reuse, modify, or redistribute the code. A license will be added only after the project owner chooses one.

## Versioning

The latest published release remains `v3.0.0`. The source metadata is being prepared for `v3.0.1`; this is a release candidate only until it is reviewed, tagged, and deliberately deployed. Keep the repository history; do not force-push or replace the repository history when publishing a release.
