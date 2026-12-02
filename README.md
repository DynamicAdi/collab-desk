# Collab Desk Pro (Next.js 16 · PostgreSQL · Prisma 7)

A back office for one content creator and their team:

- **Collabs**: brands, collabs, deliverables, and payments with screenshot proof. Payment status updates on its own: pending (days since the collab date), advance received, or paid in full.
- **GST invoice generator**: PDF invoices. Same-state brands get CGST + SGST, other states get IGST. Numbers run per financial year (e.g. `AM/26-27/0001`). Each invoice has the amount in words, bank and UPI details, and can be emailed to the brand with the PDF attached.
- **Emails (Nodemailer)**: different templates for each role and action. All of them are in **`src/lib/mail/templates.ts`**.
- **Team logins** with roles: `OWNER` and `MANAGER`.
- **Public creator profile** (`/<username>`) with a "Start a collab" form, and a **brand tracking link** (`/t/<token>`) where the brand can see deliverables and invoices and upload its own payment proof.
- **Workspace home** (`/`) reserved for the product landing page.
- **Instagram automation**: auto-schedule (photo, reel, carousel), auto replies to comments (plus a private DM), and auto DM replies.

## Stack
| Part | Where |
|---|---|
| Database schema | `prisma/schema.prisma` (PostgreSQL) |
| Prisma 7 config (DB URL, migrations, seed) | `prisma.config.ts` |
| Migrations | `prisma/migrations/` |
| DB client (driver adapter `@prisma/adapter-pg`) | `src/lib/prisma.ts` → generated client in `src/generated/prisma` |
| **All APIs** (Next.js route handlers) | `src/app/api/**/route.ts` |
| **Route protection (middleware)** | `src/proxy.ts`. In Next.js 16, `middleware.ts` was renamed to `proxy.ts`; it does the same job. |
| **UI styling** | Tailwind CSS 4 utilities and shared design tokens in `src/app/globals.css` |
| **UI font and icons** | Bundled DM Sans (`@fontsource-variable/dm-sans`) and Lucide React |
| Email sending | `src/lib/mail/mailer.ts` (Nodemailer) |
| **Email templates** | `src/lib/mail/templates.ts` |
| Who gets which email | `src/lib/notify.ts` |
| Invoice maths + PDF | `src/lib/invoice.ts` (pdfkit, with the Inter font in `assets/fonts`) |
| Instagram API / automation / scheduler | `src/lib/ig.ts`, `src/lib/automation.ts`, `src/lib/scheduler.ts` |

## Setup
```bash
# 1. Postgres: local, or managed (Neon / Supabase / Railway / RDS)
createdb collabdesk

# 2. App
cp .env.example .env            # fill DATABASE_URL, SESSION_SECRET, OWNER_*, SMTP_*
npm install                     # also runs `prisma generate`
npx prisma migrate deploy       # creates the tables
npm run db:seed                 # creates the owner login (SEED_DEMO=1 adds sample data)

npm run dev                     # http://localhost:3000  → /dashboard
```

To change the schema, edit `prisma/schema.prisma`, then run `npm run db:migrate -- --name what_changed`.

## Production (no Docker needed)
```bash
npm ci && npm run build
npx prisma migrate deploy
pm2 start ecosystem.config.cjs   # or: npm start under systemd
```
Put Nginx or Caddy with HTTPS in front, for example `aarav.yourdomain.in → localhost:3000`, and set `client_max_body_size 120m` for reel uploads.

Instagram needs a **public HTTPS** `APP_URL`, because it downloads scheduled media from `/media/...`.

The scheduler runs inside the server and checks every 30 seconds. It handles Instagram posts and a daily email of overdue payments. Keep it to **one instance**. On serverless, set `DISABLE_WORKER=1` and call `GET /api/cron?key=CRON_SECRET` every minute instead.

Backups: `pg_dump` for the database, plus the `UPLOAD_DIR` folder for screenshots, media and the profile photo.

## Route protection (`src/proxy.ts`)
| Route | Rule |
|---|---|
| Private app pages | Need a login. Without one, you're redirected to `/login?next=…` |
| `/`, `/<username>`, `/t/*`, `/media/*` | Product home, public creator profile, brand tracking pages, and shared media |
| `/api/*` | Needs a login and returns `401` JSON otherwise. These routes are public: `/api/auth/login`, `/api/public/*`, `/api/webhooks/*`, `/api/cron` (the cron route checks its own key). |
| `/dashboard/settings`, `/api/settings/*`, `/api/team/*`, `/api/instagram/connect\|disconnect` | Owner only (`403` / redirect) |
| API writes (POST/PATCH/PUT/DELETE) | Must come from the same origin (CSRF guard) |
| `/login` | If you're already signed in, you're sent to `/dashboard` |

Every route handler also checks the user against the database through `handler()` in `src/lib/api.ts`. That way a deactivated user is locked out even if their cookie hasn't expired yet.

`/register` explains the invitation-only account model. The app has one shared creator workspace, so new team accounts are created by the owner under **Business & team** rather than through public self-registration.

The workspace owner sets the public profile username in **My account**. Usernames are case-insensitive, 3–30 characters, and allow letters, numbers, periods, and underscores; periods cannot start or end the name or appear twice in a row. Availability is checked before saving; the optional **Same as my Instagram username** setting keeps the public URL in sync when the profile handle changes. Unknown profile URLs return a not-found page.

The interface defaults to a monochrome black dark mode. Users can switch to the neutral light theme from the dashboard or authentication screens; the choice is saved in the browser.

## Roles
- **OWNER** (the creator): everything, including business and invoice details, team, email settings, and connecting Instagram.
- **MANAGER** (team member): collabs, brands, deliverables, payments, invoices, requests, scheduling and auto-reply rules.

## Emails — `src/lib/mail/templates.ts`
| Recipient | Template | When |
|---|---|---|
| Brand | `requestReceived` | Brand submits "Start a collab" (includes the tracking link) |
| Brand | `requestAccepted` / `requestDeclined` | Creator accepts or declines the request |
| Brand | `deliverableLive` | A deliverable is marked Live |
| Brand | `proofReceived` | Brand uploads a payment screenshot |
| Brand | `paymentConfirmed` | Creator confirms the payment |
| Brand | `invoiceIssued` | "Email invoice" (PDF attached) |
| Brand | `paymentReminder` | "Send payment reminder" button |
| Creator + team | `newRequest`, `proofUploaded`, `overdueDigest` (daily, payments pending over 15 days), `postPublished`, `postFailed`, `instagramAttention` | Automatically |
| Team member | `invite`, `passwordReset` | Owner adds a member or resets their password |

Team emails go to every active user who has notifications turned on (set in **My account**). If `SMTP_HOST` is empty, emails are printed to the server log instead of sent. Every email is also logged in the `EmailLog` table and shown under Business & team.

## Invoices
- To create one, go to **Invoices → New invoice**, or use **Create invoice** on a collab. The amount still to be invoiced is filled in for you.
- A draft can be edited (line items, SAC, GST %, dates, note). **Issue** gives it a number and freezes the seller and buyer details. After that, the invoice can be **emailed**, **marked paid** or **cancelled**. GST rules say an issued number can't be reused, so issued invoices are never deleted.
- Payments recorded "against invoice" mark the invoice **Paid** automatically once it is fully covered.
- Fill in **Business & team → Business details** first: legal name, GSTIN, address, bank and UPI. The default SAC is 998361 (advertising services). Confirm the SAC and GST rate with your CA.

## Instagram setup
1. In the Meta app, add Instagram and choose **API setup with Instagram login**. Copy the Instagram app ID and secret into `.env`.
2. Set the OAuth redirect to `APP_URL/api/instagram/callback`.
3. Set the webhook to `APP_URL/api/webhooks/instagram`, use `IG_WEBHOOK_VERIFY_TOKEN` as the verify token, and subscribe to `comments` and `messages`.
4. Request these permissions: `instagram_business_basic`, `instagram_business_content_publish`, `instagram_business_manage_comments`, `instagram_business_manage_messages`.
5. Until App Review is approved, only Instagram accounts added as testers in the Meta app can connect.
