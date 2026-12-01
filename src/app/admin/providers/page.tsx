import { SectionHeader } from "@/components/brand/infoverse-logo";
import { ProvidersManager } from "@/components/admin/providers-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { InsuranceProvider } from "@/types/database";

export default async function AdminProvidersPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const { data } = await supabase
    .from("insurance_providers")
    .select("*")
    .order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Provider Registry"
        title="Insurance Providers"
        description="Configure provider metadata, integration status, and demo markings."
      />
      <ProvidersManager
        actorId={profile.id}
        actorRole={profile.role}
        providers={(data ?? []) as InsuranceProvider[]}
      />
    </div>
  );
}
