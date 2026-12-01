import { SectionHeader } from "@/components/brand/infoverse-logo";
import { ClaimSubmissionForm } from "@/components/forms/claim-submission-form";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export default async function NewClaimPage({
  searchParams,
}: {
  searchParams: Promise<{ policyId?: string }>;
}) {
  const sp = await searchParams;
  const { supabase, user, profile } = await getAuthenticatedProfile();
  if (!supabase || !user || !profile) return null;

  const [{ data: policies }, { data: checklists }] = await Promise.all([
    supabase
      .from("user_policies")
      .select("id, policy_number, category_id, is_demo, policy:policy_id(name), category:category_id(slug, name)")
      .eq("user_id", user.id),
    supabase
      .from("category_document_checklists")
      .select("*")
      .eq("checklist_scope", "CLAIM")
      .order("display_order", { ascending: true }),
  ]);

  const policyOptions = (policies ?? []).map((p) => {
    const cat = p.category as { slug?: string; name?: string } | null;
    const pol = p.policy as { name?: string } | null;
    return {
      id: p.id,
      policy_number: p.policy_number,
      category_id: p.category_id,
      category_slug: cat?.slug ?? "health",
      category_name: cat?.name ?? "Insurance",
      plan_name: pol?.name ?? "Policy",
      is_demo: p.is_demo,
    };
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Claims Center"
        title="Submit a New Claim"
        description="Attach supporting documents securely to your private claim folder."
      />
      <ClaimSubmissionForm
        policies={policyOptions}
        checklists={checklists ?? []}
        profile={profile as Profile}
        initialPolicyId={sp.policyId}
      />
    </div>
  );
}
