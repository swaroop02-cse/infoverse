import { SectionHeader } from "@/components/brand/infoverse-logo";
import { SettingsClient } from "@/components/dashboard/settings-client";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function CustomerSettingsPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data: prefs } = await supabase
    .from("notification_preferences")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const normalized = {
    email_enabled: prefs?.email_enabled ?? true,
    in_app_enabled: prefs?.in_app_enabled ?? true,
    sms_enabled: prefs?.sms_enabled ?? false,
    remind_30_days: prefs?.remind_30_days ?? true,
    remind_15_days: prefs?.remind_15_days ?? true,
    remind_7_days: prefs?.remind_7_days ?? true,
    remind_on_expiry: prefs?.remind_on_expiry ?? true,
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Account Preferences"
        title="Settings &amp; Security"
        description="Manage notification channels, renewal reminder cadence, and password credentials."
      />
      <SettingsClient userId={user.id} initialPrefs={normalized} />
    </div>
  );
}
