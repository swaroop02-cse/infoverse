import { SectionHeader } from "@/components/brand/infoverse-logo";
import { RenewalsManager } from "@/components/admin/renewals-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function AdminRenewalsPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const { data } = await supabase
    .from("renewals")
    .select("*, customer:user_id(full_name, email), user_policy:user_policy_id(id, policy_number)")
    .order("due_date", { ascending: true });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Renewal Operations"
        title="Policy Renewals &amp; Reminders"
        description="Trigger 30/15/7/0-day reminder dispatches via Supabase Edge Functions and record confirmed renewals."
      />
      <RenewalsManager
        actorId={profile.id}
        actorRole={profile.role}
        renewals={(data ?? []) as never}
      />
    </div>
  );
}
