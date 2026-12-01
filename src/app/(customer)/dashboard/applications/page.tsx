import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { DemoDataBadge, SectionHeader } from "@/components/brand/infoverse-logo";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDate, formatInr, formatInrCompact } from "@/lib/utils";

export default async function CustomerApplicationsPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data: apps } = await supabase
    .from("policy_applications")
    .select("*, policy:policy_id(name), provider:provider_id(name), category:category_id(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const list = apps ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Guided Applications"
        title="My Policy Applications"
        description="Track draft, submitted, under-review, awaiting-insurer, and issued applications. Payment alone never auto-issues an active policy."
        actions={
          <Button asChild size="sm">
            <Link href="/dashboard/applications/new">
              <FilePlus2 className="h-4 w-4" />
              New Application
            </Link>
          </Button>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<FilePlus2 className="h-6 w-6" />}
          title="No Applications Yet"
          description="Select an insurance product and complete the guided 10-step application workflow."
          action={
            <Button asChild>
              <Link href="/dashboard/applications/new">Start New Application</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {list.map((app) => (
            <Card key={app.id}>
              <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {app.application_number}
                    </span>
                    <StatusBadge status={app.status} />
                    {app.is_demo && <DemoDataBadge label="DEMO APPLICATION" />}
                  </div>
                  <p className="text-base font-bold text-[#101D3A] dark:text-white">
                    {(app.policy as { name?: string } | null)?.name ?? "Insurance Application"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {(app.provider as { name?: string } | null)?.name} •{" "}
                    {(app.category as { name?: string } | null)?.name} • Created{" "}
                    {formatDate(app.created_at)}
                  </p>
                  {app.insurer_reference_number && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                      Insurer Ref: {app.insurer_reference_number}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-start sm:items-end gap-2">
                  <div className="text-sm">
                    <span className="text-slate-500">Premium: </span>
                    <strong>{formatInr(app.quoted_premium_inr)}</strong>
                    <span className="text-slate-400 mx-1.5">•</span>
                    <span className="text-slate-500">Cover: </span>
                    <strong>{formatInrCompact(app.sum_insured_inr)}</strong>
                  </div>
                  {["SUBMITTED", "PAYMENT_PENDING", "DRAFT"].includes(app.status) && (
                    <Button asChild size="sm" variant="secondary">
                      <Link href={`/dashboard/applications/new?resumeId=${app.id}`}>
                        Continue / Pay
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
