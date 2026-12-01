import { SectionHeader } from "@/components/brand/infoverse-logo";
import { PoliciesManager } from "@/components/admin/policies-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { InsuranceCategory, InsurancePolicy, InsuranceProvider } from "@/types/database";

export default async function AdminPoliciesPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const [{ data: policies }, { data: providers }, { data: categories }] = await Promise.all([
    supabase
      .from("insurance_policies")
      .select("*, provider:provider_id(*), category:category_id(*)")
      .order("created_at", { ascending: false }),
    supabase.from("insurance_providers").select("*").order("name"),
    supabase.from("insurance_categories").select("*").order("display_order"),
  ]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Plan Catalog Management"
        title="Policy Management"
        description="Create, publish, unpublish, and manage comparable insurance plans and terms."
      />
      <PoliciesManager
        actorId={profile.id}
        actorRole={profile.role}
        policies={(policies ?? []) as InsurancePolicy[]}
        providers={(providers ?? []) as InsuranceProvider[]}
        categories={(categories ?? []) as InsuranceCategory[]}
      />
    </div>
  );
}
