-- ============================================================
-- INFOVERSE — Migration 002: Row Level Security (RLS) & Private Storage Policies
-- ============================================================

-- ------------------------------------------------------------
-- 1. Helper Functions (SECURITY DEFINER for clean, recursion-free RBAC checks)
-- ------------------------------------------------------------
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'ADMIN' and is_active = true
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('ADMIN', 'SUPPORT_AGENT') and is_active = true
  );
$$;

-- Prevent non-admin users from escalating their own role or active status on profile update
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Forbidden: only administrators can change roles.';
    end if;
    if new.is_active is distinct from old.is_active then
      raise exception 'Forbidden: only administrators can change account active state.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_update on public.profiles;
create trigger trg_guard_profile_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ------------------------------------------------------------
-- 2. Enable RLS on ALL Application Tables
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.insurance_providers enable row level security;
alter table public.insurance_categories enable row level security;
alter table public.insurance_products enable row level security;
alter table public.insurance_policies enable row level security;
alter table public.policy_benefits enable row level security;
alter table public.policy_exclusions enable row level security;
alter table public.category_document_checklists enable row level security;
alter table public.calculator_configs enable row level security;
alter table public.saved_shortlists enable row level security;
alter table public.saved_comparisons enable row level security;
alter table public.policy_applications enable row level security;
alter table public.user_policies enable row level security;
alter table public.renewals enable row level security;
alter table public.payments enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.claims enable row level security;
alter table public.claim_status_history enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;
alter table public.documents enable row level security;
alter table public.claim_documents enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.faqs enable row level security;
alter table public.cms_contents enable row level security;
alter table public.audit_logs enable row level security;

-- ------------------------------------------------------------
-- 3. RLS Policies
-- ------------------------------------------------------------

-- PROFILES
create policy "Profiles: self or staff can select"
  on public.profiles for select
  using (id = auth.uid() or public.is_staff());

create policy "Profiles: self or admin can update"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- PUBLIC CATALOG TABLES (Public read for published/active records; Admin manage)
create policy "Providers: public read active"
  on public.insurance_providers for select
  using (is_active = true or public.is_staff());

create policy "Providers: admin manage"
  on public.insurance_providers for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Categories: public read active"
  on public.insurance_categories for select
  using (is_active = true or public.is_staff());

create policy "Categories: admin manage"
  on public.insurance_categories for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Products: public read published"
  on public.insurance_products for select
  using (is_published = true or public.is_staff());

create policy "Products: admin manage"
  on public.insurance_products for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Policies: public read published"
  on public.insurance_policies for select
  using (is_published = true or public.is_staff());

create policy "Policies: admin manage"
  on public.insurance_policies for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Policy benefits: public read via published policy"
  on public.policy_benefits for select
  using (
    exists (
      select 1 from public.insurance_policies p
      where p.id = policy_id and (p.is_published = true or public.is_staff())
    )
  );

create policy "Policy benefits: admin manage"
  on public.policy_benefits for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Policy exclusions: public read via published policy"
  on public.policy_exclusions for select
  using (
    exists (
      select 1 from public.insurance_policies p
      where p.id = policy_id and (p.is_published = true or public.is_staff())
    )
  );

create policy "Policy exclusions: admin manage"
  on public.policy_exclusions for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Document checklists: public read"
  on public.category_document_checklists for select
  using (true);

create policy "Document checklists: admin manage"
  on public.category_document_checklists for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Calculator configs: public read active"
  on public.calculator_configs for select
  using (is_active = true or public.is_staff());

create policy "Calculator configs: admin manage"
  on public.calculator_configs for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "FAQs: public read published"
  on public.faqs for select
  using (is_published = true or public.is_staff());

create policy "FAQs: admin manage"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "CMS contents: public read published"
  on public.cms_contents for select
  using (is_published = true or public.is_staff());

create policy "CMS contents: admin manage"
  on public.cms_contents for all
  using (public.is_admin())
  with check (public.is_admin());

-- CUSTOMER SHORTLISTS & COMPARISONS
create policy "Shortlists: own select"
  on public.saved_shortlists for select
  using (user_id = auth.uid());

create policy "Shortlists: own insert"
  on public.saved_shortlists for insert
  with check (user_id = auth.uid());

create policy "Shortlists: own delete"
  on public.saved_shortlists for delete
  using (user_id = auth.uid());

create policy "Comparisons: own select"
  on public.saved_comparisons for select
  using (user_id = auth.uid());

create policy "Comparisons: own insert"
  on public.saved_comparisons for insert
  with check (user_id = auth.uid());

create policy "Comparisons: own delete"
  on public.saved_comparisons for delete
  using (user_id = auth.uid());

-- POLICY APPLICATIONS
create policy "Applications: own or staff select"
  on public.policy_applications for select
  using (user_id = auth.uid() or public.is_staff());

create policy "Applications: customer insert own draft or submitted"
  on public.policy_applications for insert
  with check (
    user_id = auth.uid()
    and status in ('DRAFT', 'SUBMITTED', 'PAYMENT_PENDING')
  );

create policy "Applications: customer update own draft"
  on public.policy_applications for update
  using (user_id = auth.uid() and status in ('DRAFT', 'ADDITIONAL_INFO_REQUIRED'))
  with check (user_id = auth.uid() and status in ('DRAFT', 'SUBMITTED', 'PAYMENT_PENDING', 'CANCELLED'));

create policy "Applications: admin update"
  on public.policy_applications for update
  using (public.is_admin())
  with check (public.is_admin());

-- USER POLICIES
create policy "User policies: own or staff select"
  on public.user_policies for select
  using (user_id = auth.uid() or public.is_staff());

create policy "User policies: customer request cancellation on own"
  on public.user_policies for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "User policies: admin insert and manage"
  on public.user_policies for all
  using (public.is_admin())
  with check (public.is_admin());

-- RENEWALS
create policy "Renewals: own or staff select"
  on public.renewals for select
  using (user_id = auth.uid() or public.is_staff());

create policy "Renewals: customer request renewal on own"
  on public.renewals for update
  using (user_id = auth.uid() and status in ('UPCOMING', 'REMINDER_SENT', 'EXPIRED'))
  with check (user_id = auth.uid() and status in ('REQUESTED', 'PAYMENT_PENDING'));

create policy "Renewals: admin manage"
  on public.renewals for all
  using (public.is_admin())
  with check (public.is_admin());

-- PAYMENTS (Customers can only view own payments; mutations happen via trusted Edge Functions / service_role)
create policy "Payments: own or staff select"
  on public.payments for select
  using (user_id = auth.uid() or public.is_staff());

create policy "Payments: admin update refund metadata"
  on public.payments for update
  using (public.is_admin())
  with check (public.is_admin());

-- PAYMENT WEBHOOK EVENTS (Admin/staff read only; inserted via service_role in Edge Function)
create policy "Webhook events: admin select"
  on public.payment_webhook_events for select
  using (public.is_admin());

-- CLAIMS
create policy "Claims: own or staff select"
  on public.claims for select
  using (user_id = auth.uid() or public.is_staff());

create policy "Claims: customer insert for own user_policy"
  on public.claims for insert
  with check (
    user_id = auth.uid()
    and status = 'SUBMITTED'
    and exists (
      select 1 from public.user_policies up
      where up.id = user_policy_id and up.user_id = auth.uid()
    )
  );

create policy "Claims: staff update"
  on public.claims for update
  using (public.is_staff())
  with check (public.is_staff());

-- CLAIM STATUS HISTORY
create policy "Claim history: own claim or staff select"
  on public.claim_status_history for select
  using (
    public.is_staff() or exists (
      select 1 from public.claims c where c.id = claim_id and c.user_id = auth.uid()
    )
  );

create policy "Claim history: staff insert"
  on public.claim_status_history for insert
  with check (public.is_staff() or exists (
    select 1 from public.claims c where c.id = claim_id and c.user_id = auth.uid() and new_status = 'SUBMITTED'
  ));

-- SUPPORT TICKETS & MESSAGES
create policy "Tickets: own or staff select"
  on public.support_tickets for select
  using (user_id = auth.uid() or public.is_staff());

create policy "Tickets: authenticated customer or public insert"
  on public.support_tickets for insert
  with check (
    (auth.uid() is null and user_id is null)
    or (user_id = auth.uid())
    or public.is_staff()
  );

create policy "Tickets: staff update"
  on public.support_tickets for update
  using (public.is_staff())
  with check (public.is_staff());

create policy "Ticket messages: own ticket non-internal or staff select"
  on public.support_messages for select
  using (
    public.is_staff()
    or (
      is_internal = false and exists (
        select 1 from public.support_tickets t
        where t.id = ticket_id and t.user_id = auth.uid()
      )
    )
  );

create policy "Ticket messages: own ticket or staff insert"
  on public.support_messages for insert
  with check (
    public.is_staff()
    or (
      is_internal = false
      and sender_id = auth.uid()
      and exists (
        select 1 from public.support_tickets t
        where t.id = ticket_id and t.user_id = auth.uid()
      )
    )
  );

-- DOCUMENTS & CLAIM DOCUMENTS
create policy "Documents: own or staff select"
  on public.documents for select
  using (user_id = auth.uid() or public.is_staff());

create policy "Documents: own insert"
  on public.documents for insert
  with check (user_id = auth.uid() and uploaded_by = auth.uid());

create policy "Documents: staff insert"
  on public.documents for insert
  with check (public.is_staff() and uploaded_by = auth.uid());

create policy "Documents: own delete eligible non-issued"
  on public.documents for delete
  using (
    (user_id = auth.uid() and document_type in ('IDENTITY_VERIFICATION', 'OTHER', 'SUPPORT_ATTACHMENT', 'CLAIM_DOCUMENT'))
    or public.is_admin()
  );

create policy "Claim documents: own claim or staff select"
  on public.claim_documents for select
  using (
    public.is_staff() or exists (
      select 1 from public.claims c where c.id = claim_id and c.user_id = auth.uid()
    )
  );

create policy "Claim documents: own claim insert"
  on public.claim_documents for insert
  with check (
    public.is_staff() or exists (
      select 1 from public.claims c where c.id = claim_id and c.user_id = auth.uid()
    )
  );

-- NOTIFICATIONS & PREFERENCES
create policy "Notifications: own select"
  on public.notifications for select
  using (user_id = auth.uid() or public.is_staff());

create policy "Notifications: own mark read"
  on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Notifications: admin insert"
  on public.notifications for insert
  with check (public.is_staff());

create policy "Notification prefs: own select"
  on public.notification_preferences for select
  using (user_id = auth.uid() or public.is_admin());

create policy "Notification prefs: own upsert"
  on public.notification_preferences for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- AUDIT LOGS (Staff read; admin or service role insert; immutable - no update/delete)
create policy "Audit logs: admin select"
  on public.audit_logs for select
  using (public.is_admin());

create policy "Audit logs: staff insert"
  on public.audit_logs for insert
  with check (public.is_staff());

-- ------------------------------------------------------------
-- 4. Private Supabase Storage Buckets & Storage RLS Policies
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('policy-documents', 'policy-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('claim-documents', 'claim-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('identity-documents', 'identity-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('payment-receipts', 'payment-receipts', false, 10485760, array['application/pdf', 'image/png']),
  ('documents', 'documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Convention: object path starts with `<user_id>/...`
create policy "Storage: owner or staff select private objects"
  on storage.objects for select
  to authenticated
  using (
    bucket_id in ('policy-documents', 'claim-documents', 'identity-documents', 'payment-receipts', 'documents')
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_staff()
    )
  );

create policy "Storage: owner upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('claim-documents', 'identity-documents', 'documents')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Storage: staff upload to any folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('policy-documents', 'claim-documents', 'identity-documents', 'payment-receipts', 'documents')
    and public.is_staff()
  );

create policy "Storage: owner update own object"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('claim-documents', 'identity-documents', 'documents')
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.is_staff()
    )
  )
  with check (
    bucket_id in ('claim-documents', 'identity-documents', 'documents')
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.is_staff()
    )
  );

create policy "Storage: owner or admin delete own object"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('claim-documents', 'identity-documents', 'documents')
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.is_admin()
    )
  );
