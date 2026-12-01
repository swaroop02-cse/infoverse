# INFOVERSE — Insurance Policy Management Platform

> **"Your Protection, Your Future."**  
> Complete Indian InsurTech platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **Supabase** as the exclusive backend platform (PostgreSQL, Auth, Row Level Security, Storage, Realtime, and Edge Functions).

---

## Architecture Highlights (Supabase-Only Backend)

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Radix UI / shadcn-style primitives, Lucide React, Recharts, React Hook Form, Zod.
- **Database**: Supabase PostgreSQL (`supabase/migrations/*.sql`) with normalized relations, enums, indexes, and triggers. No Prisma or separate database container.
- **Authentication & RBAC**: Supabase Auth + `@supabase/ssr` with roles (`CUSTOMER`, `SUPPORT_AGENT`, `ADMIN`) enforced by PostgreSQL Row Level Security (RLS), signup triggers, role-escalation guard triggers, and Next.js middleware.
- **Document Storage**: Private Supabase Storage buckets (`policy-documents`, `claim-documents`, `identity-documents`, `payment-receipts`, `documents`) protected by folder-scoped Storage RLS and short-lived signed URLs via `document-signed-url` Edge Function.
- **Server-Side Business Logic (Edge Functions)**:
  - `payment-create-order` — Validates premium server-side from PostgreSQL and creates a Razorpay order (or explicit Demo Payment Test Mode order when Razorpay credentials aren't configured).
  - `payment-verify` — Verifies Razorpay HMAC-SHA256 signature (`order_id|payment_id`) or explicit demo test confirmation, moving applications to `AWAITING_INSURER` without auto-issuing an Active policy.
  - `razorpay-webhook` — Verifies `x-razorpay-signature` and processes payment/refund events idempotently via `payment_webhook_events`.
  - `claims-notify` — Dispatches real-time in-app notifications and optional Resend transactional emails on claim updates.
  - `renewal-reminders` — Evaluates 30, 15, 7, and 0-day upcoming policy expiries respecting `notification_preferences`.
  - `document-signed-url` — Verifies owner or staff RBAC before returning a short-lived signed download URL.

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and populate your Supabase project values:
```bash
cp .env.example .env.local
```
Required keys:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server/seed/Edge Function only — NEVER expose to browser)
- Optional: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `INTERNAL_CRON_SECRET`

> **Fail-Safe Behavior**: If Supabase credentials are missing or left as placeholders, protected routes (`/dashboard/*`, `/admin/*`, `/login`, `/register`) and database-backed endpoints fail safely with a configuration notice rather than falling back to local mock persistence.

### 3. Initialize Supabase (Local or Hosted)
#### Option A — Local Supabase CLI (requires Docker Desktop running)
```bash
npm run supabase:start
npm run supabase:reset   # Applies supabase/migrations/*.sql + supabase/seed.sql
npx supabase functions serve
```

#### Option B — Hosted Supabase Project
1. Link your project: `npx supabase link --project-ref <your-project-ref>`
2. Push migrations: `npx supabase db push`
3. Run `supabase/seed.sql` in the Supabase SQL Editor to seed demo providers, categories, sample policies, document checklists, calculator rules, FAQs, and CMS pages.
4. Deploy Edge Functions and secrets:
   ```bash
   npx supabase secrets set RAZORPAY_KEY_ID=... RAZORPAY_KEY_SECRET=... RAZORPAY_WEBHOOK_SECRET=... RESEND_API_KEY=... INTERNAL_CRON_SECRET=...
   npx supabase functions deploy payment-create-order
   npx supabase functions deploy payment-verify
   npx supabase functions deploy razorpay-webhook
   npx supabase functions deploy claims-notify
   npx supabase functions deploy renewal-reminders
   npx supabase functions deploy document-signed-url
   ```

### 4. Seed Development Users (Admin, Support Agent, Customer)
Set `SEED_ADMIN_PASSWORD`, `SEED_SUPPORT_PASSWORD`, and `SEED_CUSTOMER_PASSWORD` in `.env.local`, then run:
```bash
npm run seed:users
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Quality Assurance & Testing Commands

```bash
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint verification
npm test             # Vitest unit & integration tests
npm run build        # Production Next.js build
npm run test:e2e     # Playwright desktop, tablet & mobile browser tests
```

---

## Compliance & Regulatory Disclosures

- **Non-Intermediary Notice**: INFOVERSE is a software platform for policy discovery, comparison, and document/claim tracking. It is not an insurer or IRDAI-licensed intermediary unless explicitly authorized and disclosed.
- **Demo Data**: Sample providers, plans, premiums, statistics, testimonials, and calculator results are clearly marked as **DEMO DATA / ESTIMATE ONLY** and do not constitute actual insurance offers.
- **Policy Issuance**: Payment confirmation moves an application to `AWAITING_INSURER`. Policies become `ACTIVE` only upon verified insurer issuance confirmation.
- **DPDP Act Alignment**: Explicit registration consent timestamps, private Storage buckets, RLS isolation, and zero card/UPI credential persistence.
