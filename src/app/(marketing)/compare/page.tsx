import type { Metadata } from "next";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { AlertBox } from "@/components/ui/feedback";
import { CompareWorkbench } from "@/components/comparison/compare-workbench";
import { fetchPublishedPolicies } from "@/services/catalog";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Compare Insurance Policies",
  description:
    "Search, filter, shortlist, and compare up to 4 compatible insurance policies side-by-side in INR.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; policy?: string }>;
}) {
  const sp = await searchParams;
  const [policiesResult, auth] = await Promise.all([
    fetchPublishedPolicies(),
    getAuthenticatedProfile(),
  ]);

  let shortlistedIds: string[] = [];
  if (auth.supabase && auth.user) {
    const { data } = await auth.supabase
      .from("saved_shortlists")
      .select("policy_id")
      .eq("user_id", auth.user.id);
    shortlistedIds = (data ?? []).map((r) => r.policy_id);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <SectionHeader
        eyebrow="Transparent Policy Comparison Engine"
        title="Compare Insurance Plans Side-by-Side"
        description="Filter across categories, highlight coverage & exclusion differences, save comparisons to your account, or export a clean summary."
      />

      {!policiesResult.configured ? (
        <AlertBox variant="warning" title="Supabase Configuration Required">
          Configure Supabase environment variables and run <code>supabase/seed.sql</code> to load comparable policies from PostgreSQL.
        </AlertBox>
      ) : policiesResult.error ? (
        <AlertBox variant="danger" title="Error Loading Plans">
          {policiesResult.error}
        </AlertBox>
      ) : (
        <CompareWorkbench
          initialPolicies={policiesResult.data}
          initialCategory={sp.category || "all"}
          initialQuery={sp.q || ""}
          initialSelectedIds={sp.policy ? [sp.policy] : []}
          isAuthenticated={Boolean(auth.user)}
          initialShortlistedIds={shortlistedIds}
        />
      )}
    </div>
  );
}
