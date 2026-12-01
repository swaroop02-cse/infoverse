-- ============================================================
-- INFOVERSE — Migration 003: Realtime Publication & Helpful Constraints
-- ============================================================

-- Enable Supabase Realtime for notifications and claims (RLS still governs what each subscriber receives)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.notifications;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.claims;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- Helpful unique generator functions for human-readable reference IDs
create or replace function public.generate_infoverse_ref(prefix text)
returns text
language plpgsql
set search_path = public
as $$
begin
  return upper(prefix) || '-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6));
end;
$$;

-- Additional foreign-key covering indexes for optimal join performance
create index if not exists idx_applications_policy on public.policy_applications(policy_id);
create index if not exists idx_applications_provider on public.policy_applications(provider_id);
create index if not exists idx_applications_category on public.policy_applications(category_id);
create index if not exists idx_user_policies_app on public.user_policies(application_id);
create index if not exists idx_user_policies_policy on public.user_policies(policy_id);
create index if not exists idx_user_policies_provider on public.user_policies(provider_id);
create index if not exists idx_user_policies_category on public.user_policies(category_id);
create index if not exists idx_payments_user_policy on public.payments(user_policy_id);
create index if not exists idx_payments_renewal on public.payments(renewal_id);
create index if not exists idx_claims_category on public.claims(category_id);
create index if not exists idx_documents_application on public.documents(application_id);
create index if not exists idx_documents_ticket on public.documents(ticket_id);
create index if not exists idx_tickets_assigned_to on public.support_tickets(assigned_to);
create index if not exists idx_audit_logs_actor on public.audit_logs(actor_id);
