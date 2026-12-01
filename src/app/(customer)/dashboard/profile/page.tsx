import { SectionHeader } from "@/components/brand/infoverse-logo";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export default async function CustomerProfilePage() {
  const { profile } = await getAuthenticatedProfile();
  if (!profile) return null;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Account Details"
        title="My Profile"
        description="Manage your contact details and personal particulars saved in Supabase."
      />
      <ProfileForm profile={profile as Profile} />
    </div>
  );
}
