import * as React from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RealtimeNotifier } from "@/components/dashboard/realtime-notifier";
import { SupabaseConfigGuard } from "@/components/layout/supabase-config-guard";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export default async function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, user, profile, configError } = await getAuthenticatedProfile();

  if (configError || !supabase) {
    return <SupabaseConfigGuard contextLabel="the customer dashboard" />;
  }

  if (!user || !profile) {
    redirect("/login?redirect=/dashboard");
  }

  const { count: unreadCount } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  return (
    <DashboardShell
      profile={profile as Profile}
      unreadNotificationsCount={unreadCount ?? 0}
    >
      <RealtimeNotifier userId={user.id} />
      {children}
    </DashboardShell>
  );
}
