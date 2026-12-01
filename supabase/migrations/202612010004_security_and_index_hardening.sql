-- INFOVERSE Supabase Migration 004: Security and Index Hardening
-- Restrict direct RPC execution of internal trigger functions and add covering indexes on foreign keys.

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;

create index if not exists idx_calculator_configs_updated_by on public.calculator_configs(updated_by);
create index if not exists idx_claim_documents_doc_id on public.claim_documents(document_id);
create index if not exists idx_claim_status_history_changed_by on public.claim_status_history(changed_by);
create index if not exists idx_cms_contents_updated_by on public.cms_contents(updated_by);
create index if not exists idx_documents_uploaded_by on public.documents(uploaded_by);
create index if not exists idx_insurance_policies_product on public.insurance_policies(product_id);
create index if not exists idx_renewals_user_policy on public.renewals(user_policy_id);
create index if not exists idx_saved_shortlists_policy on public.saved_shortlists(policy_id);
create index if not exists idx_support_messages_sender on public.support_messages(sender_id);
