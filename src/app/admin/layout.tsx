import * as React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { SupabaseConfigGuard } from "@/components/layout/supabase-config-guard";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { isStaffRole } from "@/lib/permissions/rbac";
import type { Profile } from "@/types/database";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user, profile, configError } = await getAuthenticatedProfile();

  if (configError || !supabase) {
    return <SupabaseConfigGuard contextLabel="the administrator portal" />;
  }

  if (!user || !profile) {
    redirect("/login?redirect=/admin");
  }

  if (!isStaffRole(profile.role) || !profile.is_active) {
    redirect("/dashboard?error=forbidden_admin");
  }

  return <AdminShell profile={profile as Profile}>{children}</AdminShell>;
}
