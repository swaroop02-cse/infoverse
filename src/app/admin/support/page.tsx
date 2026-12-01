import { SectionHeader } from "@/components/brand/infoverse-logo";
import { AdminSupportManager } from "@/components/admin/support-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function AdminSupportPage() {
  const { supabase, profile } = await getAuthenticatedProfile();
  if (!supabase || !profile) return null;

  const [{ data: tickets }, { data: messages }] = await Promise.all([
    supabase.from("support_tickets").select("*").order("created_at", { ascending: false }),
    supabase.from("support_messages").select("*").order("created_at", { ascending: true }),
  ]);

  const enriched = (tickets ?? []).map((t) => ({
    ...t,
    messages: (messages ?? []).filter((m) => m.ticket_id === t.id),
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Customer Support Operations"
        title="Support Tickets"
        description="Respond to customer enquiries, update ticket workflows, and track resolution."
      />
      <AdminSupportManager
        actorId={profile.id}
        actorRole={profile.role}
        tickets={enriched as never}
      />
    </div>
  );
}
