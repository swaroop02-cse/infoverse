import { SectionHeader } from "@/components/brand/infoverse-logo";
import { PolicyApplicationWizard } from "@/components/forms/policy-application-wizard";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { fetchPublishedPolicies } from "@/services/catalog";
import type { Profile } from "@/types/database";

export default async function NewPolicyApplicationPage({
  searchParams,
}: {
  searchParams: Promise<{ policyId?: string }>;
}) {
  const sp = await searchParams;
  const [policiesResult, auth] = await Promise.all([
    fetchPublishedPolicies(),
    getAuthenticatedProfile(),
  ]);

  if (!auth.profile) return null;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Guided Policy Application"
        title="Apply for an Insurance Policy"
        description="Complete all review steps, accept disclosures, and verify payment via Supabase Edge Functions."
      />
      <PolicyApplicationWizard
        policies={policiesResult.data}
        profile={auth.profile as Profile}
        initialPolicyId={sp.policyId}
      />
    </div>
  );
}
