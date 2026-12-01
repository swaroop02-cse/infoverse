import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { InsuranceCategory } from "@/types/database";

export default async function AdminCategoriesPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const { data } = await supabase
    .from("insurance_categories")
    .select("*")
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Catalog Taxonomy"
        title="Insurance Categories"
        description="Manage category activation, hero artwork paths, alt text, and taglines."
      />
      <CategoriesManager
        actorId={profile.id}
        actorRole={profile.role}
        categories={(data ?? []) as InsuranceCategory[]}
      />
    </div>
  );
}
