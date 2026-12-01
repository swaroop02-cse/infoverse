import { SectionHeader } from "@/components/brand/infoverse-logo";
import { ContentAndCalculatorsManager } from "@/components/admin/content-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function AdminContentPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const [{ data: calcConfigs }, { data: faqs }, { data: cmsPages }] = await Promise.all([
    supabase.from("calculator_configs").select("*").order("category_slug"),
    supabase.from("faqs").select("*").order("display_order"),
    supabase.from("cms_contents").select("*").order("content_key"),
  ]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="CMS & Calculators"
        title="Content &amp; Calculator Management"
        description="Configure demo calculator rules, manage FAQs, and update legal disclosures."
      />
      <ContentAndCalculatorsManager
        actorId={profile.id}
        actorRole={profile.role}
        calcConfigs={calcConfigs ?? []}
        faqs={faqs ?? []}
        cmsPages={cmsPages ?? []}
      />
    </div>
  );
}
