import { SectionHeader } from "@/components/brand/infoverse-logo";
import { ClaimsManager } from "@/components/admin/claims-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function AdminClaimsPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const [{ data: claims }, { data: docs }] = await Promise.all([
    supabase
      .from("claims")
      .select("*, customer:user_id(full_name, email), user_policy:user_policy_id(policy_number)")
      .order("submitted_at", { ascending: false }),
    supabase
      .from("documents")
      .select("id, claim_id, file_name")
      .not("claim_id", "is", null),
  ]);

  const enriched = (claims ?? []).map((c) => ({
    ...c,
    docs: (docs ?? []).filter((d) => d.claim_id === c.id),
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Claims Operations"
        title="Claims Review &amp; Insurer Decision Log"
        description="Inspect private claim documents, request missing information, and record formal insurer decisions without fabricating outcomes."
      />
      <ClaimsManager
        actorId={profile.id}
        actorRole={profile.role}
        claims={enriched as never}
      />
    </div>
  );
}
