import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CatalogExplorer } from "@/components/insurance/catalog-explorer";
import { PolicyCard } from "@/components/insurance/policy-card";
import { fetchPublishedPolicies } from "@/services/catalog";

export default async function DashboardExplorePage() {
  const policiesResult = await fetchPublishedPolicies();

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow="Policy Discovery"
        title="Explore Insurance Plans & Product Guides"
        description="Browse published plans in Supabase or inspect all 50 product transparency sheets."
      />
      {policiesResult.data.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {policiesResult.data.map((policy) => (
            <PolicyCard key={policy.id} policy={policy} />
          ))}
        </div>
      )}
      <CatalogExplorer />
    </div>
  );
}
