import { SectionHeader } from "@/components/brand/infoverse-logo";
import { KycClient } from "@/components/dashboard/kyc-client";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { KycSubmission } from "@/types/database";

export default async function KycPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data } = await supabase
    .from("kyc_submissions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Identity Verification"
        title="KYC Verification"
        description="Submit masked PAN/Aadhaar details and identity documents for underwriting verification."
      />
      <KycClient userId={user.id} submissions={(data ?? []) as KycSubmission[]} />
    </div>
  );
}
