# Match'nMove

Full-stack quote marketplace for moving companies built with **Next.js App Router + TypeScript + Tailwind + Prisma + Postgres + custom JWT auth + Stripe**.

## Features
- Multi-user recruitment workspace, team invitations, assigned mover CRM and approved lead-based outreach. See [recruitment setup and deployment](docs/recruitment-workspace.md).
- Public marketing site: home, quote flow, contact, about, faq, terms, thank-you pages.
- 3-step quote request flow.
- API endpoints for quote submission, contact form, mover leads, lead unlock, Stripe webhook.
- Mover authentication (credentials or Google sign-in + JWT cookie session) and protected dashboard with profile progress + leads.
- Lead distribution by service area and pay-per-lead model.
- Optional move-out cleaning quotes, cleaner accounts, privacy-safe cleaner leads, and fixed-price monthly cleaner billing.
- Prisma schema for users, movers, quotes, leads, payments, messages, logs.

## Local development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env` from `.env.example` and set values.
3. Run prisma:
   ```bash
   npx prisma migrate dev --name init
   npm run prisma:seed
   ```
4. Start:
   ```bash
   npm run dev
   ```

The seed creates a local demo mover, `mover@matchnmove.co.nz`. Set `SEED_MOVER_PASSWORD` in `.env` to choose its
password; otherwise the seed generates one and prints it. The demo mover is never created in production unless
`ALLOW_DEMO_MOVER_SEED=true` is set, which should only ever be used on a throwaway preview database.

## Railway deployment

See [Production operations](docs/PRODUCTION_OPERATIONS.md) for the launch-scale monitoring, backup, health-check, and scaling checklist.

1. Create a new Railway project and attach a Postgres service.
2. Add environment variables from `.env.example`.
3. Deploy this repo (Railway auto-detects `railway.json`).
4. Run once in Railway shell:
   ```bash
   npx prisma migrate deploy
   npm run prisma:seed
   ```
   In production this only creates the default lead pricing rule. If an earlier deploy created
   `mover@matchnmove.co.nz`, delete that account from the production database.

## Minimum variables for a first live preview
- `DATABASE_URL`
  Railway Postgres can supply this directly, for example `${{Postgres.DATABASE_URL}}`.
- `NEXTAUTH_URL`
  Set this to your Railway public URL or custom domain, for example `https://your-service.up.railway.app`.
- `NEXT_PUBLIC_APP_URL`
  Set this to the same public URL as `NEXTAUTH_URL`.
- `NEXTAUTH_SECRET`
  Generate a long random secret before deploying.
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL`
- `SUPPORT_EMAIL`
- `DEFAULT_FROM_EMAIL`
- `INFO_FROM_EMAIL`
- `NO_REPLY_FROM_EMAIL`
- `AUTH_FROM_EMAIL`
- `FEEDBACK_FROM_EMAIL`
- `REVIEW_FROM_EMAIL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_SECURE`
- `SMTP_REQUIRE_TLS`
- `NEXT_PUBLIC_SUPPORT_EMAIL`
- `NEXT_PUBLIC_INFO_EMAIL`
- `NEXT_PUBLIC_CONTACT_EMAIL`
- `NEXT_PUBLIC_PARTNERS_EMAIL`
- `NEXT_PUBLIC_FEEDBACK_EMAIL`
- `NEXT_PUBLIC_PRIVACY_EMAIL`
- `NEXT_PUBLIC_NO_REPLY_EMAIL`

## Optional integrations
- `ADDRESS_AUTOCOMPLETE_BASE_URL`
  Optional Photon-compatible `/api/` endpoint. When Google Places is unavailable, automatic suggestions
  use Photon with NZ filtering, a 5-minute bounded cache, and shared requests. Defaults to
  `https://photon.komoot.io/api/`; its public service is intended for reasonable request volumes and
  has no availability guarantee. Configure a hosted/private instance for higher traffic.
- `ADDRESS_SEARCH_BASE_URL`
  Optional Nominatim-compatible endpoint for explicit manual searches. The public endpoint is never used for autocomplete.
- `GOOGLE_CLOUD_PROJECT_ID`
  Optional project override for Google Places automatic suggestions. The app otherwise infers it from
  `GOOGLE_SHEETS_SERVICE_ACCOUNT_EMAIL`. The service account needs `roles/serviceusage.serviceUsageConsumer`,
  Places API (New), and billing enabled.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
  Enables the Google Identity Services button on the mover login page.
- `GOOGLE_CLIENT_ID`
  Optional server-side override for Google ID token verification. Leave blank unless it differs from `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
  Required only if you want live Stripe billing flows.
- `CLEANER_STRIPE_INVOICING_ENABLED=true`
  Sends each closed cleaner calendar-month invoice through Stripe. Keep this `false` until Stripe Invoicing and the webhook are ready.
- `CLEANER_STRIPE_INVOICE_DUE_DAYS`
  Optional payment term for cleaner invoices; defaults to 14 days.
- `CLEANER_STRIPE_TAX_RATE_ID`
  Optional active, inclusive Stripe Tax Rate. It is deliberately blank by default: confirm Match 'n Move's GST treatment first. Exclusive rates are rejected because the cleaner lead total must remain exactly $15 NZD.
- `NEXT_PUBLIC_LANGUAGES_ENABLED=true`
  Restores the preserved multilingual interface, language selector, saved locale preferences, and localized emails. It is disabled by default, so the application currently stays in New Zealand English.
- `STORAGE_ACCESS_KEY`
- `STORAGE_SECRET_KEY`
- `STORAGE_BUCKET`
- `STORAGE_REGION`
- `STORAGE_ENDPOINT`
  Required for private verification-document storage. Leave the endpoint blank only when using AWS S3.

For the Railway `mover-verification` bucket, use reference variables rather than
pasted credentials: `STORAGE_ACCESS_KEY=${{mover-verification.ACCESS_KEY_ID}}`,
`STORAGE_SECRET_KEY=${{mover-verification.SECRET_ACCESS_KEY}}`,
`STORAGE_BUCKET=${{mover-verification.BUCKET}}`,
`STORAGE_REGION=${{mover-verification.REGION}}` and
`STORAGE_ENDPOINT=${{mover-verification.ENDPOINT}}`. Redeploy after credential
changes. Logos use versioned application URLs; their redirects to signed storage
URLs must not be cached because those signatures expire.

## Notes
- No watermark references are included in the UI.
- The legacy mover unlock endpoint keeps its existing no-Stripe development behaviour; cleaner unlocks always create a real internal monthly ledger charge.

## Cleaner marketplace and billing

Customers can opt into free move-out cleaning quotes on step 3 of the existing moving quote form. Cleaning is matched only against the pickup property's NZ service region. Cleaner previews omit the customer's name, email, phone, exact address, destination, and moving inventory until the cleaner explicitly confirms the fixed $15 NZD lead charge.

Cleaner purchases are grouped by Auckland calendar month. The background worker closes prior months and either:

- creates and emails an idempotent Stripe invoice when `CLEANER_STRIPE_INVOICING_ENABLED=true`; or
- sends the existing internal invoice-available notification while retaining the ledger when Stripe invoicing is disabled.

For live Stripe invoices, register `/api/webhooks/stripe` for `invoice.paid`, `invoice.payment_failed`, `invoice.voided`, and `invoice.marked_uncollectible`. Stripe test mode records the send event but does not deliver a real invoice email.

Before activating cleaners in production:

1. Deploy Prisma migrations with `npm run prisma:migrate:deploy`.
2. Confirm the business's GST/tax treatment with its accountant. If applicable, create an inclusive Stripe Tax Rate and set `CLEANER_STRIPE_TAX_RATE_ID`.
3. Configure the Stripe webhook and secrets, then enable cleaner Stripe invoicing.
4. Verify the cleaner's email in their account and activate the company in `/admin/cleaners`.

## Google mover sign-in
The mover login page uses Google Identity Services to collect a Google ID token, then `/api/mover/google` verifies it server-side and issues the existing `mm_session` cookie.

To enable it:
1. In Google Cloud Console, create or choose an OAuth client with application type `Web application`.
2. Add authorized JavaScript origins for each app origin you use, for example:
   ```text
   http://localhost:3000
   https://www.matchnmove.co.nz
   https://your-service.up.railway.app
   ```
3. Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` to that Web client ID in `.env` and Railway.
4. Restart the dev server or redeploy so Next.js picks up the public env var.

This ID-token button flow does not use an OAuth redirect callback URL.

## Google Workspace Email
The app sends transactional email through Nodemailer using the `SMTP_*` variables.

Your domain MX records route inbound mail to Google Workspace. For outbound app mail, use one of these Google Workspace options:

- SMTP relay: keep `SMTP_HOST=smtp-relay.gmail.com`, `SMTP_PORT=587`, and `SMTP_SECURE=false`. In Google Admin, allow the deployed app/server to use SMTP relay, either by IP allowlisting or SMTP authentication.
- Mailbox SMTP: use `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER=your-workspace-address`, and `SMTP_PASS` set to an app password or approved SMTP credential.

Run this before deploying email changes:
```bash
npm run email:verify
```

For mover lead alerts, keep a stable, recognisable sender identity:

```bash
LEAD_FROM_NAME=Match 'n Move Leads
LEAD_FROM_EMAIL=leads@matchnmove.co.nz
LEAD_REPLY_TO_EMAIL=support@matchnmove.co.nz
SMTP_REQUIRE_TLS=true
```

When `EMAIL_FORCE_SMTP_USER_FROM=true`, the app preserves `LEAD_FROM_NAME` but uses the authenticated `SMTP_USER`
address to avoid sender-alignment problems. Movers can send themselves a privacy-safe alert test from Dashboard →
Alerts and security. An accepted test confirms the SMTP handoff only; the mover should check both Inbox and Spam, mark a valid
message as not spam, and add the sender to contacts.

Before relying on lead alerts in production, verify one received message with Gmail's **Show original** view. SPF,
DKIM, and DMARC should all pass, and the DKIM signing domain should be `matchnmove.co.nz`. Also verify the domain in
Google Postmaster Tools and use Google Workspace Email Log Search when tracing an individual message ID.

To send a real test email as well:
```bash
$env:SEND_TEST_EMAIL="true"; $env:TEST_EMAIL="you@example.com"; npm run email:verify
```

## Production email queue
Transactional emails are stored in the `EmailDelivery` table before delivery. This covers contact notifications,
mover verification, password resets, and verified review surveys. Failed sends are retried with exponential backoff.
In production, the app also starts a small background worker that processes queued email and lead lifecycle jobs,
including the 24-hour unopened-lead warning and 48-hour redistribution checks.

`EmailDelivery.status = SENT` means the SMTP provider accepted the message. It does not guarantee Inbox placement.
The admin Quote Flow page labels this state as **SMTP accepted**, exposes the provider message ID for log searches,
and separately records an authenticated dashboard view when a mover displays an assigned lead.

Required production variables:
```bash
EMAIL_QUEUE_SECRET=replace-with-a-long-random-secret
EMAIL_MAX_ATTEMPTS=5
EMAIL_RETRY_BASE_MS=60000
EMAIL_RETRY_MAX_MS=1800000
EMAIL_SENDING_STALE_MS=600000
EMAIL_FORCE_SMTP_USER_FROM=true
SMTP_REQUIRE_TLS=true
BACKGROUND_JOBS_ENABLED=true
BACKGROUND_JOBS_INTERVAL_MS=60000
BACKGROUND_JOBS_PROCESS_LIMIT=50
```

Use `EMAIL_FORCE_SMTP_USER_FROM=true` when sending through `smtp.gmail.com` unless every `*_FROM_EMAIL` address is
configured as an approved Google Workspace send-as alias for `SMTP_USER`.

You can also call this endpoint manually, or from a Railway cron/external uptime job as a backup:
```bash
POST https://www.matchnmove.co.nz/api/email/process?limit=50
Authorization: Bearer $EMAIL_QUEUE_SECRET
```

## Secure Google Sheets lead register

New quote requests can be appended automatically to a company-owned Google Sheet for the communications team. The integration uses a dedicated service account, a durable Postgres retry queue, idempotent Quote IDs, raw-value formula protection, and named Workspace sharing.

Production setup and security operations are documented in [`docs/LEAD_GOOGLE_SHEETS_SETUP.md`](docs/LEAD_GOOGLE_SHEETS_SETUP.md). After configuring Railway and sharing the Sheet with the service account, an MFA-verified admin completes setup at `/admin/leads`.

## Shared partner inbox

`/admin/inbox` connects the actual Google Workspace support mailbox through Gmail OAuth, with shared conversations, replies, drafts, attachments, assignments, private notes, company history and follow-up tasks. Existing SMTP notifications and outreach safeguards remain in force. Owners explicitly grant colleagues read/send access; colleagues see assigned conversations only.

Follow [`docs/PARTNER_INBOX_SETUP.md`](docs/PARTNER_INBOX_SETUP.md) to create the Google OAuth client, store its credentials securely, connect **support@matchnmove.co.nz**, configure the dedicated `PARTNER_INBOX_ENCRYPTION_KEY`, and perform the final live round-trip acceptance test. The app never automatically sends an invitation when a mailbox or company address is added.

Inbox tests run with `npm test` (policy/UI) and opt-in `INBOX_TEST_DATABASE_URL` / `INBOX_TEST_BASE_URL` for database/provider and authenticated HTTP integration tests. Integration suites enforce a loopback database ending in `_test`; do not point them at production.
