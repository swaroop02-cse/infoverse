-- INFOVERSE — Migration 006: Enable Supabase Realtime for Payments, Applications, Policies & Renewals
-- RLS policies from Migration 002 continue to restrict each subscriber to their own rows.

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.payments;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.policy_applications;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.user_policies;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.renewals;
    exception when duplicate_object then null;
    end;
  end if;
end $$;
