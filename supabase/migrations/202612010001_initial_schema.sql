-- ============================================================
-- INFOVERSE — Migration 001: Core Schema, Enums, Indexes & Triggers
-- Supabase PostgreSQL ONLY (No Prisma)
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. Enums
-- ------------------------------------------------------------
create type public.user_role as enum ('CUSTOMER', 'SUPPORT_AGENT', 'ADMIN');

create type public.provider_integration_status as enum (
  'MANUAL',
  'SANDBOX',
  'LIVE_API',
  'DISABLED'
);

create type public.application_status as enum (
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'ADDITIONAL_INFO_REQUIRED',
  'PAYMENT_PENDING',
  'PAYMENT_SUCCESSFUL',
  'AWAITING_INSURER',
  'ISSUED',
  'REJECTED',
  'CANCELLED'
);

create type public.user_policy_status as enum (
  'APPLICATION_PENDING',
  'PAYMENT_PENDING',
  'AWAITING_PROVIDER',
  'ACTIVE',
  'EXPIRED',
  'CANCELLED'
);

create type public.payment_status as enum (
  'CREATED',
  'PENDING',
  'SUCCESSFUL',
  'FAILED',
  'REFUNDED'
);

create type public.claim_status as enum (
  'SUBMITTED',
  'UNDER_REVIEW',
  'DOCUMENTS_REQUIRED',
  'ADDITIONAL_INFO_REQUIRED',
  'FORWARDED_TO_INSURER',
  'APPROVED',
  'REJECTED',
  'SETTLED'
);

create type public.renewal_status as enum (
  'UPCOMING',
  'REMINDER_SENT',
  'REQUESTED',
  'PAYMENT_PENDING',
  'COMPLETED',
  'EXPIRED',
  'CANCELLED'
);

create type public.document_type as enum (
  'POLICY_DOCUMENT',
  'PAYMENT_RECEIPT',
  'CLAIM_DOCUMENT',
  'IDENTITY_VERIFICATION',
  'RENEWAL_CERTIFICATE',
  'SUPPORT_ATTACHMENT',
  'OTHER'
);

create type public.ticket_status as enum (
  'OPEN',
  'IN_PROGRESS',
  'WAITING_FOR_CUSTOMER',
  'RESOLVED',
  'CLOSED'
);

create type public.ticket_priority as enum (
  'LOW',
  'MEDIUM',
  'HIGH',
  'URGENT'
);

create type public.notification_type as enum (
  'WELCOME',
  'EMAIL_VERIFICATION',
  'APPLICATION_UPDATE',
  'PAYMENT_UPDATE',
  'POLICY_ISSUANCE',
  'CLAIM_UPDATE',
  'DOCUMENT_REQUEST',
  'RENEWAL_REMINDER',
  'RENEWAL_COMPLETE',
  'SUPPORT_REPLY',
  'SYSTEM'
);

-- ------------------------------------------------------------
-- 2. Updated-at Helper Trigger
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------
-- 3. Profiles (linked to auth.users)
-- ------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  mobile text,
  role public.user_role not null default 'CUSTOMER',
  is_active boolean not null default true,
  date_of_birth date,
  gender text,
  city text,
  state text,
  pincode text,
  address text,
  dpdp_consent_at timestamptz,
  dpdp_consent_version text,
  preferred_language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_role on public.profiles(role);
create index idx_profiles_email on public.profiles(email);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 4. Insurance Providers, Categories, Products & Policies
-- ------------------------------------------------------------
create table public.insurance_providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  support_email text,
  support_phone text,
  website_url text,
  irdai_reg_note text,
  integration_status public.provider_integration_status not null default 'MANUAL',
  is_demo boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_providers_updated_at
  before update on public.insurance_providers
  for each row execute function public.set_updated_at();

create table public.insurance_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  route_slug text not null unique,
  tagline text not null,
  description text not null,
  hero_image text not null,
  hero_image_alt text not null,
  icon_name text not null default 'Shield',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_categories_updated_at
  before update on public.insurance_categories
  for each row execute function public.set_updated_at();

create table public.insurance_products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.insurance_categories(id) on delete cascade,
  slug text not null unique,
  name text not null,
  short_description text not null,
  overview text not null,
  hero_image text not null,
  hero_image_alt text not null,
  covers jsonb not null default '[]'::jsonb,
  who_should_consider jsonb not null default '[]'::jsonb,
  coverage_limits_info text not null,
  benefits jsonb not null default '[]'::jsonb,
  eligibility text not null,
  duration_and_frequency text not null,
  addons_and_riders jsonb not null default '[]'::jsonb,
  waiting_and_restrictions jsonb not null default '{}'::jsonb,
  exclusions jsonb not null default '[]'::jsonb,
  required_documents jsonb not null default '[]'::jsonb,
  claim_process jsonb not null default '[]'::jsonb,
  renewal_and_cancellation text not null,
  faqs jsonb not null default '[]'::jsonb,
  calculator_type text not null,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_products_category on public.insurance_products(category_id);

create trigger trg_products_updated_at
  before update on public.insurance_products
  for each row execute function public.set_updated_at();

create table public.insurance_policies (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.insurance_providers(id) on delete restrict,
  category_id uuid not null references public.insurance_categories(id) on delete restrict,
  product_id uuid references public.insurance_products(id) on delete set null,
  plan_code text not null unique,
  name text not null,
  slug text not null unique,
  tagline text,
  description text not null,
  annual_premium_inr numeric(12,2) not null check (annual_premium_inr >= 0),
  payment_frequency text not null default 'Annual',
  sum_insured_inr numeric(14,2) not null check (sum_insured_inr >= 0),
  duration_months integer not null default 12 check (duration_months > 0),
  eligibility_summary text not null,
  waiting_period_text text not null default 'Not available',
  deductible_text text not null default 'Not available',
  copayment_text text not null default 'Not available',
  sub_limits_text text not null default 'Not available',
  room_rent_limit_text text not null default 'Not applicable',
  renewal_terms text not null default 'Annual renewal subject to insurer underwriting terms',
  claim_process_summary text not null,
  important_terms text not null,
  coverage_highlights jsonb not null default '[]'::jsonb,
  addons_available jsonb not null default '[]'::jsonb,
  is_demo boolean not null default true,
  demo_label text not null default 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.',
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_policies_category on public.insurance_policies(category_id);
create index idx_policies_provider on public.insurance_policies(provider_id);
create index idx_policies_published_featured on public.insurance_policies(is_published, is_featured);

create trigger trg_policies_updated_at
  before update on public.insurance_policies
  for each row execute function public.set_updated_at();

create table public.policy_benefits (
  id uuid primary key default gen_random_uuid(),
  policy_id uuid not null references public.insurance_policies(id) on delete cascade,
  title text not null,
  description text,
  display_order integer not null default 0
);

create index idx_policy_benefits_policy on public.policy_benefits(policy_id);

create table public.policy_exclusions (
  id uuid primary key default gen_random_uuid(),
  policy_id uuid not null references public.insurance_policies(id) on delete cascade,
  title text not null,
  description text,
  display_order integer not null default 0
);

create index idx_policy_exclusions_policy on public.policy_exclusions(policy_id);

create table public.category_document_checklists (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.insurance_categories(id) on delete cascade,
  checklist_scope text not null default 'CLAIM' check (checklist_scope in ('CLAIM', 'APPLICATION')),
  document_name text not null,
  description text,
  is_required boolean not null default true,
  display_order integer not null default 0
);

create index idx_checklists_category on public.category_document_checklists(category_id, checklist_scope);

create table public.calculator_configs (
  id uuid primary key default gen_random_uuid(),
  category_slug text not null unique,
  title text not null,
  description text not null,
  base_rate numeric(10,4) not null,
  rules_json jsonb not null default '{}'::jsonb,
  disclaimer text not null,
  is_demo boolean not null default true,
  is_active boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger trg_calculator_configs_updated_at
  before update on public.calculator_configs
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 5. Shortlists & Saved Comparisons
-- ------------------------------------------------------------
create table public.saved_shortlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  policy_id uuid not null references public.insurance_policies(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, policy_id)
);

create index idx_shortlists_user on public.saved_shortlists(user_id);

create table public.saved_comparisons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_slug text not null,
  title text not null,
  policy_ids uuid[] not null check (cardinality(policy_ids) between 1 and 4),
  notes text,
  created_at timestamptz not null default now()
);

create index idx_comparisons_user on public.saved_comparisons(user_id);

-- ------------------------------------------------------------
-- 6. Policy Applications & Issued Customer Policies
-- ------------------------------------------------------------
create table public.policy_applications (
  id uuid primary key default gen_random_uuid(),
  application_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  policy_id uuid not null references public.insurance_policies(id) on delete restrict,
  provider_id uuid not null references public.insurance_providers(id) on delete restrict,
  category_id uuid not null references public.insurance_categories(id) on delete restrict,
  status public.application_status not null default 'DRAFT',
  applicant_details jsonb not null default '{}'::jsonb,
  category_specific_details jsonb not null default '{}'::jsonb,
  selected_addons jsonb not null default '[]'::jsonb,
  quoted_premium_inr numeric(12,2) not null check (quoted_premium_inr >= 0),
  sum_insured_inr numeric(14,2) not null check (sum_insured_inr >= 0),
  terms_accepted boolean not null default false,
  terms_accepted_at timestamptz,
  insurer_reference_number text,
  reviewer_notes text,
  is_demo boolean not null default true,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  issued_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_applications_user on public.policy_applications(user_id);
create index idx_applications_status on public.policy_applications(status);

create trigger trg_applications_updated_at
  before update on public.policy_applications
  for each row execute function public.set_updated_at();

create table public.user_policies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  application_id uuid references public.policy_applications(id) on delete set null,
  policy_id uuid not null references public.insurance_policies(id) on delete restrict,
  provider_id uuid not null references public.insurance_providers(id) on delete restrict,
  category_id uuid not null references public.insurance_categories(id) on delete restrict,
  policy_number text not null unique,
  status public.user_policy_status not null default 'APPLICATION_PENDING',
  start_date date,
  expiry_date date,
  premium_inr numeric(12,2) not null check (premium_inr >= 0),
  coverage_inr numeric(14,2) not null check (coverage_inr >= 0),
  insurer_confirmation_ref text,
  cancellation_requested boolean not null default false,
  cancellation_reason text,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_user_policies_user on public.user_policies(user_id);
create index idx_user_policies_status_expiry on public.user_policies(status, expiry_date);

create trigger trg_user_policies_updated_at
  before update on public.user_policies
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 7. Renewals & Payments
-- ------------------------------------------------------------
create table public.renewals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  user_policy_id uuid not null references public.user_policies(id) on delete restrict,
  renewal_number text not null unique,
  due_date date not null,
  renewal_premium_inr numeric(12,2) not null check (renewal_premium_inr >= 0),
  status public.renewal_status not null default 'UPCOMING',
  last_reminder_stage integer,
  last_reminder_sent_at timestamptz,
  renewed_start_date date,
  renewed_expiry_date date,
  insurer_confirmation_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_renewals_user on public.renewals(user_id);
create index idx_renewals_due_status on public.renewals(due_date, status);

create trigger trg_renewals_updated_at
  before update on public.renewals
  for each row execute function public.set_updated_at();

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  application_id uuid references public.policy_applications(id) on delete set null,
  user_policy_id uuid references public.user_policies(id) on delete set null,
  renewal_id uuid references public.renewals(id) on delete set null,
  receipt_number text not null unique,
  gateway text not null default 'RAZORPAY' check (gateway in ('RAZORPAY', 'DEMO_TEST')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  amount_inr numeric(12,2) not null check (amount_inr > 0),
  currency text not null default 'INR',
  status public.payment_status not null default 'CREATED',
  is_demo boolean not null default true,
  refund_reference text,
  refund_amount_inr numeric(12,2),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_payments_user on public.payments(user_id);
create index idx_payments_status on public.payments(status);
create index idx_payments_application on public.payments(application_id);

create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

create table public.payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,
  event_type text not null,
  razorpay_order_id text,
  razorpay_payment_id text,
  payload jsonb not null,
  signature_verified boolean not null default false,
  processed_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 8. Claims & Claim History
-- ------------------------------------------------------------
create table public.claims (
  id uuid primary key default gen_random_uuid(),
  claim_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  user_policy_id uuid not null references public.user_policies(id) on delete restrict,
  category_id uuid not null references public.insurance_categories(id) on delete restrict,
  claim_type text not null,
  incident_date date not null,
  incident_location text,
  incident_description text not null,
  requested_amount_inr numeric(12,2) check (requested_amount_inr >= 0),
  approved_amount_inr numeric(12,2) check (approved_amount_inr >= 0),
  contact_name text not null,
  contact_email text not null,
  contact_mobile text not null,
  status public.claim_status not null default 'SUBMITTED',
  insurer_decision_status text,
  insurer_decision_reference text,
  insurer_settlement_notes text,
  customer_remarks text,
  internal_notes text,
  is_demo boolean not null default true,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_claims_user on public.claims(user_id);
create index idx_claims_policy on public.claims(user_policy_id);
create index idx_claims_status on public.claims(status);

create trigger trg_claims_updated_at
  before update on public.claims
  for each row execute function public.set_updated_at();

create table public.claim_status_history (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.claims(id) on delete cascade,
  previous_status public.claim_status,
  new_status public.claim_status not null,
  remarks text,
  changed_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);

create index idx_claim_history_claim on public.claim_status_history(claim_id, changed_at);

-- ------------------------------------------------------------
-- 9. Support Tickets & Messages
-- ------------------------------------------------------------
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  contact_name text not null,
  contact_email text not null,
  contact_mobile text,
  subject text not null,
  category text not null default 'General',
  priority public.ticket_priority not null default 'MEDIUM',
  status public.ticket_status not null default 'OPEN',
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_tickets_user on public.support_tickets(user_id);
create index idx_tickets_status on public.support_tickets(status);

create trigger trg_tickets_updated_at
  before update on public.support_tickets
  for each row execute function public.set_updated_at();

create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_role public.user_role,
  message text not null,
  is_internal boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_support_messages_ticket on public.support_messages(ticket_id, created_at);

-- ------------------------------------------------------------
-- 10. Private Document Metadata & Claim Document Links
-- ------------------------------------------------------------
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  user_policy_id uuid references public.user_policies(id) on delete set null,
  application_id uuid references public.policy_applications(id) on delete set null,
  claim_id uuid references public.claims(id) on delete set null,
  ticket_id uuid references public.support_tickets(id) on delete set null,
  document_type public.document_type not null,
  bucket_name text not null,
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 10485760),
  checklist_item text,
  uploaded_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index idx_documents_user on public.documents(user_id);
create index idx_documents_claim on public.documents(claim_id);
create index idx_documents_policy on public.documents(user_policy_id);

create table public.claim_documents (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.claims(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  checklist_label text,
  created_at timestamptz not null default now(),
  unique (claim_id, document_id)
);

-- ------------------------------------------------------------
-- 11. Notifications & Preferences
-- ------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  message text not null,
  link_url text,
  is_read boolean not null default false,
  email_sent boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_notifications_user_read on public.notifications(user_id, is_read, created_at desc);

create table public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  email_enabled boolean not null default true,
  in_app_enabled boolean not null default true,
  sms_enabled boolean not null default false,
  remind_30_days boolean not null default true,
  remind_15_days boolean not null default true,
  remind_7_days boolean not null default true,
  remind_on_expiry boolean not null default true,
  marketing_updates boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger trg_notification_prefs_updated_at
  before update on public.notification_preferences
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 12. CMS Content, FAQs & Audit Logs
-- ------------------------------------------------------------
create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  category_slug text,
  question text not null,
  answer text not null,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_faqs_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

create table public.cms_contents (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique,
  title text not null,
  body_markdown text not null,
  is_published boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger trg_cms_updated_at
  before update on public.cms_contents
  for each row execute function public.set_updated_at();

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role public.user_role,
  action text not null,
  entity_type text not null,
  entity_id text,
  previous_state jsonb,
  new_state jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_audit_logs_entity on public.audit_logs(entity_type, entity_id);
create index idx_audit_logs_created on public.audit_logs(created_at desc);

-- ------------------------------------------------------------
-- 13. Auth Signup Trigger: Provision Profile + Default Preferences + Welcome Notification
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_mobile text;
  v_consent_at timestamptz;
begin
  v_full_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));
  v_mobile := nullif(trim(new.raw_user_meta_data ->> 'mobile'), '');
  v_consent_at := case
    when (new.raw_user_meta_data ->> 'dpdp_consent') = 'true' then now()
    else null
  end;

  insert into public.profiles (id, full_name, email, mobile, role, dpdp_consent_at, dpdp_consent_version)
  values (
    new.id,
    v_full_name,
    new.email,
    v_mobile,
    'CUSTOMER', -- Strictly ignore any client-supplied role during registration
    v_consent_at,
    case when v_consent_at is not null then '2026-v1' else null end
  )
  on conflict (id) do nothing;

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.notifications (user_id, type, title, message, link_url)
  values (
    new.id,
    'WELCOME',
    'Welcome to INFOVERSE!',
    'Your account is ready. Explore insurance categories, compare plans, or calculate an estimated premium.',
    '/dashboard/explore'
  );

  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
