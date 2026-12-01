import { SectionHeader } from "@/components/brand/infoverse-logo";
import { NotificationsClient } from "@/components/dashboard/notifications-client";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function CustomerNotificationsPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Live Alerts"
        title="Notifications"
        description="Real-time updates on policy applications, payments, claims, renewals, and support replies."
      />
      <NotificationsClient userId={user.id} notifications={data ?? []} />
    </div>
  );
}
