import * as React from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getAuthenticatedProfile } from "@/lib/supabase/server";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await getAuthenticatedProfile();
  const userSummary = profile
    ? {
        id: profile.id,
        fullName: profile.full_name,
        role: profile.role,
      }
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader userSummary={userSummary} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
