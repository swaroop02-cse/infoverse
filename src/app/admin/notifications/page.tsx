import { SectionHeader } from "@/components/brand/infoverse-logo";
import { AdminNotificationsManager } from "@/components/admin/notifications-manager";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function AdminNotificationsPage() {
  const { supabase } = await getAuthenticatedProfile();
  if (!supabase) return null;

  const [{ data: customers }, { data: recent }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email").order("full_name"),
    supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(25),
  ]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Communications"
        title="Notifications Dispatch"
        description="Send targeted real-time notifications and inspect recent alert history."
      />
      <AdminNotificationsManager customers={customers ?? []} recent={recent ?? []} />
    </div>
  );
}
