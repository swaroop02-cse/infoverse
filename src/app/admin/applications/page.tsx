import { SectionHeader } from "@/components/brand/infoverse-logo";
import { AlertBox } from "@/components/ui/feedback";
import { ApplicationsManager } from "@/components/admin/applications-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function AdminApplicationsPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const { data } = await supabase
    .from("policy_applications")
    .select("*, applicant:user_id(full_name, email), policy:policy_id(name, duration_months)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Underwriting & Issuance Tracking"
        title="Policy Applications"
        description="Review submitted applications and record verified insurer issuance references."
      />
      <AlertBox variant="warning" title="Issuance Compliance Rule">
        Setting an application to <strong>ISSUED</strong> (which activates the customer policy) strictly requires a verified insurer confirmation reference and prior payment verification.
      </AlertBox>
      <ApplicationsManager
        actorId={profile.id}
        actorRole={profile.role}
        applications={(data ?? []) as never}
      />
    </div>
  );
}
