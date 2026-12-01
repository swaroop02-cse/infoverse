-- INFOVERSE Supabase Migration 005: Schema & Table Privileges for PostgREST (anon / authenticated)
-- RLS policies in Migration 002 enforce row-level access; PostgreSQL also requires explicit table GRANTs
-- for PostgREST roles (anon and authenticated) to query or mutate tables.

grant usage on schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Public catalog & CMS read access for anon + authenticated
grant select on
  public.insurance_providers,
  public.insurance_categories,
  public.insurance_products,
  public.insurance_policies,
  public.policy_benefits,
  public.policy_exclusions,
  public.category_document_checklists,
  public.calculator_configs,
  public.faqs,
  public.cms_contents
to anon, authenticated;

-- Admin catalog management privileges (guarded by is_admin() RLS policies)
grant insert, update, delete on
  public.insurance_providers,
  public.insurance_categories,
  public.insurance_products,
  public.insurance_policies,
  public.policy_benefits,
  public.policy_exclusions,
  public.category_document_checklists,
  public.calculator_configs,
  public.faqs,
  public.cms_contents
to authenticated;

-- Allow anonymous public contact enquiries (guarded by RLS user_id is null)
grant insert on public.support_tickets to anon;

-- Authenticated portal & staff privileges (guarded by row-owner and RBAC RLS policies)
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.saved_shortlists, public.saved_comparisons to authenticated;
grant select, insert, update on public.policy_applications, public.renewals to authenticated;
grant select, insert, update, delete on public.user_policies to authenticated;
grant select, update on public.payments to authenticated;
grant select on public.payment_webhook_events to authenticated;
grant select, insert, update on public.claims, public.support_tickets to authenticated;
grant select, insert on
  public.claim_status_history,
  public.support_messages,
  public.claim_documents,
  public.audit_logs
to authenticated;
grant select, insert, delete on public.documents to authenticated;
grant select, insert, update on public.notifications to authenticated;
grant select, insert, update, delete on public.notification_preferences to authenticated;
