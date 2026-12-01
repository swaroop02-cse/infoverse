import { SectionHeader } from "@/components/brand/infoverse-logo";
import { AdminUsersManager } from "@/components/admin/users-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export default async function AdminUsersPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Access Control"
        title="Admin &amp; Staff User Roles"
        description="Assign CUSTOMER, SUPPORT_AGENT, or ADMIN roles backed by PostgreSQL RLS and guard triggers."
      />
      <AdminUsersManager
        actorId={profile.id}
        actorRole={profile.role}
        users={(data ?? []) as Profile[]}
      />
    </div>
  );
}
