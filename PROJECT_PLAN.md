# INFOVERSE — Project Architecture & Implementation Plan

> **"Your Protection, Your Future."**  
> All-in-one Indian InsurTech platform for discovering, comparing, calculating estimates for, applying for, purchasing, and managing insurance policies.

---

## 1. Non-Negotiable Architecture (Supabase Only)

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui patterns (Radix UI primitives), Lucide React, Recharts, React Hook Form, Zod.
- **Database**: Supabase PostgreSQL (`supabase/migrations/`, `supabase/seed.sql`). No Prisma, no separate database server, no Docker Compose PostgreSQL.
- **Authentication & Authorization**: Supabase Auth (`@supabase/supabase-js`, `@supabase/ssr`) with role-based access control (`CUSTOMER`, `SUPPORT_AGENT`, `ADMIN`) enforced by PostgreSQL Row Level Security (RLS), Next.js middleware, and server-side checks.
- **Storage**: Supabase Storage private buckets (`documents`, `claim-documents`, `policy-documents`, `identity-documents`, `payment-receipts`) with strict Storage RLS and short-lived signed URLs.
- **Server-Side Business Logic**: Supabase Edge Functions (`supabase/functions/`) for Razorpay order creation, HMAC payment verification, idempotent webhook ingestion, claim/application notifications (Resend), scheduled renewal reminders (30/15/7/0 days), and secure signed document URLs.
- **Realtime**: Supabase Realtime subscriptions (RLS-protected) for live claim status updates and customer notifications.
- **Fail-Safe Policy**: Application never silently falls back to local JSON/mock persistence or an alternate backend when Supabase configuration is missing.

---

## 2. Database Schema Overview (`supabase/migrations/`)

1. `profiles` — Extends `auth.users` with `full_name`, `email`, `mobile`, `role` (`CUSTOMER | SUPPORT_AGENT | ADMIN`), `is_active`, `date_of_birth`, `city`, `state`, `address`, `kyc_status`, `dpdp_consent_at`.
2. `insurance_providers` — Provider master data (`name`, `slug`, `registration_note`, `support_email`, `integration_status`, `is_demo`, `is_active`).
3. `insurance_categories` — 7 core + additional categories (`name`, `slug`, `tagline`, `description`, `hero_image`, `display_order`, `is_active`).
4. `insurance_products` — Detailed product taxonomy under each category (40+ products across Life, Health, Motor, Travel, Home, Business, Additional) with full template fields (overview, coverages, target audience, eligibility, waiting periods, exclusions, documents, claim steps, renewal terms, FAQs).
5. `insurance_policies` — Comparable plan catalog linked to provider, category, and product (`plan_code`, `name`, `annual_premium_inr`, `sum_insured_inr`, `duration_months`, `waiting_period_text`, `deductible_text`, `copayment_text`, `sub_limits_text`, `room_rent_limit_text`, `claim_process_summary`, `important_terms`, `is_demo`, `is_published`, `is_featured`).
6. `policy_benefits`, `policy_exclusions`, `policy_addons` — Normalized lists for comparison and filtering.
7. `category_document_checklists` — Configurable claim & application document checklists per category.
8. `calculator_configs` — Configurable demo estimation rules & parameters per category (strictly labeled as estimates).
9. `saved_shortlists` & `saved_comparisons` — Customer-saved policies and up-to-4-plan comparisons.
10. `policy_applications` — 10-step workflow (`DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `ADDITIONAL_INFO_REQUIRED`, `PAYMENT_PENDING`, `PAYMENT_SUCCESSFUL`, `AWAITING_INSURER`, `ISSUED`, `REJECTED`, `CANCELLED`). Payment success never auto-issues a policy.
11. `user_policies` — Issued/managed customer policies (`APPLICATION_PENDING`, `PAYMENT_PENDING`, `AWAITING_PROVIDER`, `ACTIVE`, `EXPIRED`, `CANCELLED`).
12. `payments` & `payment_webhook_events` — Razorpay orders, verified payments, refunds, and idempotent webhook event log.
13. `claims`, `claim_status_history`, `claim_documents` — End-to-end claims tracking separating platform workflow status from insurer decision references.
14. `documents` — Private metadata pointing to Supabase Storage object paths, linked to user, policy, claim, or ticket.
15. `renewals` — Renewal requests, schedule history, and linked payments.
16. `notifications` & `notification_preferences` — In-app + email preferences (30d/15d/7d/0d renewal reminders, claims, payments, support).
17. `support_tickets` & `support_messages` — Customer support & public contact enquiries.
18. `cms_contents` & `faqs` — Admin-managed legal disclaimers, homepage highlights, and FAQs.
19. `audit_logs` — Immutable administrative audit trail.

---

## 3. Milestones & Execution Checklist

1. **Setup & Tooling**: Next.js App Router, Tailwind CSS v4, Radix UI, Lucide, Recharts, Zod, RHF, `@supabase/supabase-js`, `@supabase/ssr`, Vitest, Playwright.
2. **Supabase Backend**: SQL migrations (tables, enums, indexes, triggers, functions), complete RLS policies, Storage buckets & policies, seed SQL with clearly marked demo records, and Deno Edge Functions.
3. **Design System & Public Website**: Original INFOVERSE shield-infinity SVG logo, header/dropdown/mobile menu, footer, homepage sections, legal/compliance pages (DPDP Act & IRDAI non-intermediary disclaimer), and dark mode support.
4. **Full Product Catalog & Pages**: 7 category hubs + 40+ dedicated product pages following the 19-point template, bespoke generated/curated category visuals with meaningful alt text and graceful fallbacks.
5. **Comparison & Calculators**: Multi-criteria policy search/filter/sort, 4-plan compatible side-by-side comparison with difference highlights & print/save, plus interactive category calculators with server/client Zod validation and clear demo-estimate labels.
6. **Customer Portal**: Auth flows, dashboard overview, My Policies, 10-step Policy Application + Razorpay test/demo checkout, Claims Center with category checklists & private uploads, Document Vault, Renewals, Notifications (Realtime), Support Tickets, Profile & Settings.
7. **Admin & Support Portal**: 17-route admin suite with Recharts analytics, customer/provider/category/product/policy/calculator/FAQ management, application & claim review (without fabricating insurer decisions), CSV exports, and audit logs.
8. **QA & Verification**: Unit tests (calculators, validation, RBAC, status transitions, payment signatures), integration tests, Playwright E2E flows across desktop/tablet/mobile viewports, TypeScript/ESLint/build checks, and live browser inspection.
