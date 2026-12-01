import { SectionHeader } from "@/components/brand/infoverse-logo";
import { AlertBox } from "@/components/ui/feedback";
import { RenewalsClient } from "@/components/dashboard/renewals-client";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function CustomerRenewalsPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data: renewals } = await supabase
    .from("renewals")
    .select("*, user_policy:user_policy_id(policy_number)")
    .eq("user_id", user.id)
    .order("due_date", { ascending: true });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Renewal Management"
        title="Upcoming &amp; Past Renewals"
        description="Automated server-side reminders trigger at 30 days, 15 days, 7 days, and on expiry date."
      />
      <AlertBox variant="info" title="Automated Reminder Schedule">
        Reminder alerts are dispatched by the Supabase <code>renewal-reminders</code> Edge Function according to your notification preferences in Settings.
      </AlertBox>
      <RenewalsClient renewals={(renewals ?? []) as never} />
    </div>
  );
}
