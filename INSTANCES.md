# TongYongMail instance registry

Only record non-secret infrastructure identifiers here. Never record passwords, `ADMIN_KEY`, API tokens, secret values, or recovery codes.

## Production: `mail.abzmh.top`

- Status: V3.0.0 deployed; health and real inbound email acceptance passed.
- Website: `https://mail.abzmh.top`
- Email domain: `abzmh.top`
- Worker: `abzmh-email`
- D1 database: `abzmh-mailbox-db`
- D1 database ID: `56ea0651-e555-43a1-9aab-25edac24b9b1`
- Cron: `*/15 * * * *`
- Deployed version: `1475c60b-59c4-4741-9bf2-0ac47ec8d692`
- Deployment date: 2026-12-13
- `/health`: passed (`success: true`, `database: true`, `worker: abzmh-email-v3`)
- External inbound email: passed; message content displayed correctly.
- Global 25-email over-limit stress test: intentionally not run.

## New instance template

For each new domain, create a dedicated Worker and D1, then record: site hostname, email domain, Worker name, D1 name/ID, Git commit, deployment date, health status, email routing status, and acceptance status. Do not include secret values.
