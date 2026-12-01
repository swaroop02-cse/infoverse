import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CompareWorkbench } from "@/components/comparison/compare-workbench";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { fetchPublishedPolicies } from "@/services/catalog";
import { formatDate } from "@/lib/utils";

export default async function DashboardComparePage() {
  const [policiesResult, auth] = await Promise.all([
    fetchPublishedPolicies(),
    getAuthenticatedProfile(),
  ]);

  if (!auth.supabase || !auth.user) return null;

  const [{ data: shortlists }, { data: savedComparisons }] = await Promise.all([
    auth.supabase
      .from("saved_shortlists")
      .select("policy_id")
      .eq("user_id", auth.user.id),
    auth.supabase
      .from("saved_comparisons")
      .select("*")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Customer Comparison Workspace"
        title="Compare Policies & Saved Lists"
        description="Compare up to 4 compatible plans and save comparisons directly to your Supabase profile."
      />

      {(savedComparisons ?? []).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Saved Comparisons</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(savedComparisons ?? []).map((cmp) => (
              <div
                key={cmp.id}
                className="rounded-xl border border-[#dbe4f8] bg-[#F5F8FF] p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="font-semibold text-sm">{cmp.title}</p>
                <p className="text-slate-500 mt-0.5">
                  Category: {cmp.category_slug} • Saved {formatDate(cmp.created_at)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <CompareWorkbench
        initialPolicies={policiesResult.data}
        isAuthenticated={true}
        initialShortlistedIds={(shortlists ?? []).map((s) => s.policy_id)}
      />
    </div>
  );
}
