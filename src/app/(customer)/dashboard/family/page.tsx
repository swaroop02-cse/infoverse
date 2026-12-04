import { SectionHeader } from "@/components/brand/infoverse-logo";
import { FamilyManagerClient } from "@/components/dashboard/family-manager-client";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { FamilyMember } from "@/types/database";

export default async function FamilyMembersPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data } = await supabase
    .from("family_members")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Policyholders & Nominees"
        title="Family Members &amp; Nominee Management"
        description="Maintain insured family member profiles and nominee designations for your policies."
      />
      <FamilyManagerClient
        userId={user.id}
        initialMembers={(data ?? []) as FamilyMember[]}
      />
    </div>
  );
}
