import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CustomersManager } from "@/components/admin/customers-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export default async function AdminCustomersPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const { data: customers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "CUSTOMER")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Customer Directory"
        title="Customers"
        description="Search registered policyholders, inspect profile status, and activate or deactivate accounts."
      />
      <CustomersManager
        actorId={profile.id}
        actorRole={profile.role}
        customers={(customers ?? []) as Profile[]}
      />
    </div>
  );
}
