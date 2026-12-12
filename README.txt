ABZMH Mail V3 — D1-only full MIME email archive

V3 FEATURES
- Stores the full original RFC 822/MIME message in D1, split into Base64 TEXT chunks.
- Parses the original message when opened, so the viewer can reconstruct HTML/text, decoded headers, inline CID raster images, and attachments.
- Provides downloadable individual attachments and the original .eml source.
- Keeps the two existing admin pages: mailbox list and received mail.
- Deleting a mailbox deletes all its emails and raw MIME chunks.
- Emails are retained for 48 hours; the existing cron trigger runs every 15 minutes.
- D1 only. No R2 binding is required.

WHY BASE64 CHUNKS
D1 supports TEXT/BLOB values, but a single D1 row/string/BLOB is limited to 2,000,000 bytes. V3 stores 600,000 raw bytes per chunk (at most 800,000 Base64 characters per row), then reconstructs the original byte stream when needed.

STORAGE / MESSAGE LIMITS
- V3 application limit: 10 MiB per incoming email (including attachments). Larger messages are rejected with a clear SMTP response. This conservative cap helps keep parsing and reading within Workers Free memory/CPU limits.
- V3 raw-message budget: 280 MiB total across retained emails. Base64 adds about one-third overhead, leaving room for metadata/indexes under the D1 Free 500 MB per-database limit.
- D1 Free database limit is 500 MB; the maximum D1 row/string/BLOB is 2,000,000 bytes.
- Emails, inline resources, attachments and original MIME are all inside the D1 raw message chunks. They are removed together by the 48-hour cleanup or mailbox deletion.
- HTML email runs in a sandboxed iframe without scripts/forms. External images require an explicit user click. Common raster CID inline images (PNG/JPEG/GIF/WebP/AVIF) are embedded into the viewer.
- Attachment filenames are sanitized and attachments are served as downloads with X-Content-Type-Options: nosniff.

DESTRUCTIVE RESET
v3-reset.sql intentionally DROPS the existing V2 tables and data, including:
- all current mailbox addresses;
- all current received emails;
- all current admin users/password hashes/sessions/login attempt history;
- any legacy signup_events table.
It then creates the clean V3 schema.

This follows your instruction that the current content does not need to be retained. Cloudflare Email Routing rules, the Worker custom domain mail.abzmh.top, the D1 binding, and the Worker cron trigger are not changed by this SQL file.

UPGRADE ORDER
1. Make a copy of the local project folder if you want a code rollback. No existing D1 email data is being preserved by this V3 reset.
2. Replace only src/index.js with this package's src/index.js.
3. Keep your current wrangler.jsonc. It already contains the D1 binding, custom domain mail.abzmh.top, and cron trigger. Do not overwrite it.
4. Keep .dev.vars unchanged. Do not upload it to GitHub.
5. Syntax check:
   node --check .\src\index.js
6. Reset LOCAL D1 only:
   npx.cmd wrangler d1 execute abzmh-mailbox-db --local --file=.\v3-reset.sql
7. Start local Worker:
   npx.cmd wrangler dev
8. Bootstrap a local admin using the ADMIN_KEY in .dev.vars at /api/setup/bootstrap; sign in, change the temporary password, create test mailbox, and test HTML, CID images, attachments, .eml download, delete, and 48-hour expiry.
9. Only after local testing is accepted, reset REMOTE D1 (this permanently removes all current online data):
   npx.cmd wrangler d1 execute abzmh-mailbox-db --remote --file=.\v3-reset.sql
10. Deploy:
    npx.cmd wrangler deploy --secrets-file .\.dev.vars
11. Re-initialize the production admin using the existing ADMIN_KEY secret. The old admin login no longer exists after reset. Use username admin and choose a temporary password, then change it after first login.

IMPORTANT
- Do not run the remote reset until local tests are complete. It permanently deletes all existing online mailbox/email/admin records.
- Do not replace wrangler.jsonc or .dev.vars.
- Do not share ADMIN_KEY, administrator passwords, browser cookies, or GitHub tokens in chat.
