# TongYongMail V3 deployment and migration guide

## 1. Safety rules

- Confirm the Cloudflare account and target Worker/D1 before every deployment.
- Each independent domain should use its own Worker, D1 database, admin secret, and email routing.
- Never reuse a D1 database ID from another instance.
- `local-schema.sql` is only for a brand-new empty database. It is not an upgrade tool.
- Never run a destructive reset SQL file as part of a normal deployment.
- Back up production D1 before any schema migration or destructive data operation.
- Do not commit local secrets or per-machine instance configuration.

## 2. Configuration files

| File | Purpose | Commit? |
|---|---|---:|
| `config/instance.example.json` | Placeholder instance template | Yes |
| `config/instance.local.json` | Current machine/instance values | No |
| `.dev.vars.example` | Local secret template | Yes |
| `.dev.vars` | Local secret values | No |
| `wrangler.jsonc` | Generated Wrangler config | No |
| `local-schema.sql` | Complete schema for a new empty D1 | Yes |
| `migrations/*.sql` | Numbered schema migrations | Yes |

Required local instance fields: `workerName`, `siteHostname`, `mailDomain`, `databaseName`, `databaseId`, `compatibilityDate`, `cron`, `observability`, and `previewUrls`.

## 3. Restore on another computer

```powershell
git clone <repository-url>
cd TongYongMail
npm.cmd ci
npx.cmd wrangler login
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup.ps1
Copy-Item .\config\instance.example.json .\config\instance.local.json
notepad .\config\instance.local.json
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\generate-config.ps1
Copy-Item .\.dev.vars.example .\.dev.vars
notepad .\.dev.vars
npm.cmd run check
```

Use the secure instance record to restore non-secret resource identifiers. Re-enter secrets locally; do not store them in Git.

## 4. Create and deploy a new instance

1. Add/verify the domain in the target Cloudflare account.
2. Create a dedicated D1 database: `npx.cmd wrangler d1 create <database-name>`. Record its database ID.
3. Copy `config/instance.example.json` to `config/instance.local.json` and fill in the new resource values.
4. Generate Wrangler config: `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\generate-config.ps1`.
5. For a newly created empty D1 only, initialize the schema: `npx.cmd wrangler d1 execute <database-name> --remote --file=./local-schema.sql`.
6. Set a unique secret: `npx.cmd wrangler secret put ADMIN_KEY --name <worker-name>`.
7. Run `npm.cmd run check`, then deploy with `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\deploy.ps1`. Review the target and type `DEPLOY` only when correct.
8. Configure Cloudflare Email Routing/MX to the intended Worker.
9. Bootstrap the administrator, set a strong password, check `https://<site-hostname>/health`, and send a real email from an external provider.

The script blocks the known production Worker `abzmh-email` and D1 `abzmh-mailbox-db` unless `-AllowProductionTarget` is explicitly supplied. That switch does not skip the interactive `DEPLOY` confirmation.

## 5. Current email retention behavior

The following rules operate independently:

- Delete messages older than 48 hours.
- Keep no more than 25 messages across the entire system (all mailboxes combined). On inbound delivery, trim to 24 before inserting the new message; on scheduled cleanup, trim to 25. Oldest `received_at` first. Delete associated `email_raw_chunks` rows together with each email.
- Cron: `*/15 * * * *`.
- The admin interface reports the system-wide count as `X / 25`.
- D1 database-size inspection and storage-capacity reclamation are not part of V3.0.0.

The migration named `0002_storage_capacity_lock.sql` is retained to preserve the already-applied migration history. Its single-row lock table is now used to serialize the global email-retention operation; it does not perform D1 size checks or capacity cleanup.

## 6. Schema and migrations

- `migrations/0001_initial_schema.sql`: initial application tables.
- `migrations/0002_storage_capacity_lock.sql`: lock table required by the global retention logic. The historical filename is intentionally unchanged.
- `local-schema.sql`: combined schema for a brand-new empty D1.

For an existing database, inspect the applied schema/migration state and apply only the missing, reviewed migration. Do not blindly rerun initialization or reset SQL.

## 7. Acceptance checklist

- [ ] Site opens.
- [ ] `/health` returns `success: true`, `database: true`, and the expected `mailDomain`.
- [ ] `/api/config` returns the expected email domain.
- [ ] Admin bootstrap, login, password change, and logout work.
- [ ] Mailbox creation uses the expected domain.
- [ ] A real external email is received.
- [ ] Sender, subject, body, and headers display correctly.
- [ ] HTML is sandboxed; attachment and `.eml` download work.
- [ ] 48-hour cleanup and global 25-message retention are reviewed for the target instance.
- [ ] The Worker cannot access another instance's D1.

## 8. GitHub release workflow

1. Work in the existing repository clone and preserve its Git history.
2. Replace/update tracked source and documentation; do not copy local config or secrets.
3. Run `npm.cmd ci` and `npm.cmd run check`.
4. Review `git status --short` and confirm no `.dev.vars`, `.env`, `config/instance.local.json`, `wrangler.jsonc`, `.wrangler/`, `node_modules/`, database, or backup files are staged.
5. Commit the release and create tag `v3.0.0`. Push the existing branch and tag. Do not force-push.
6. GitHub Actions runs the Node syntax check on pushes and pull requests.
