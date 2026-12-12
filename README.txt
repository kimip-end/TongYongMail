ABZMH Mail Admin v2

This package replaces the previous Turnstile/public signup dashboard with a private admin dashboard.

Features:
- Admin username/password login using HttpOnly, SameSite=Strict session cookies.
- Initial admin account is bootstrapped once through the existing ADMIN_KEY secret.
- Default initial username/password requested by you: admin / a12345.
- First login forces a password change to at least 12 characters.
- Mailbox create/list/permanent delete. Deleting a mailbox permanently deletes its emails in an atomic D1 batch.
- Only active mailbox rows accept incoming emails.
- Inbox UI shows emails from the last 48 hours only.
- Cron cleanup every 15 minutes deletes emails older than 48 hours and expired sessions/login attempts.
- No Turnstile dependency in this version.

Files:
- src/index.js: replace the project's existing src/index.js
- migration.sql: run once against both local and remote D1
- wrangler.jsonc: replace the project's config. It intentionally omits `addresses` until the MX migration is planned; the scheduled cleanup trigger is included.

Important:
- The initial password a12345 is weak and temporary. Change it at the first login. Use a unique password at least 12 characters long before exposing the admin panel publicly.
- ADMIN_KEY remains a server-side secret only for one-time bootstrap and rate-limit hashing. It is not entered in the web UI.
- The one-time bootstrap endpoint is POST /api/setup/bootstrap and refuses to run once an admin user exists.
- Bootstrap separately for local D1 and production D1 because they are independent databases.
- Migration permanently removes emails older than 48 hours, drops the obsolete signup_events table, and permanently removes old mailboxes marked inactive (plus their emails). Review/backup before executing if those old inactive records are needed.
- `addresses` is intentionally omitted so deployment does not activate or reconcile the catch-all email route while Mailgun MX records are still present.
