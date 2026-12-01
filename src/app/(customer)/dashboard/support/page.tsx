import { SectionHeader } from "@/components/brand/infoverse-logo";
import { SupportClient } from "@/components/dashboard/support-client";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export default async function CustomerSupportPage() {
  const { supabase, user, profile } = await getAuthenticatedProfile();
  if (!supabase || !user || !profile) return null;

  const { data: tickets } = await supabase
    .from("support_tickets")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Help Desk"
        title="Support Tickets"
        description="Raise support requests and exchange tracked messages with support agents."
      />
      <SupportClient profile={profile as Profile} tickets={tickets ?? []} />
    </div>
  );
}
