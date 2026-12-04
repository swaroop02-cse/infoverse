import Link from "next/link";
import { ClipboardList, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { AlertBox, EmptyState } from "@/components/ui/feedback";
import { DemoDataBadge, SectionHeader } from "@/components/brand/infoverse-logo";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDate, formatInr } from "@/lib/utils";

export default async function CustomerClaimsPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data: claims } = await supabase
    .from("claims")
    .select("*, user_policy:user_policy_id(policy_number), category:category_id(name)")
    .eq("user_id", user.id)
    .order("submitted_at", { ascending: false });

  const list = claims ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Claims Center"
        title="My Insurance Claims"
        description="Submit new claims with category-specific document checklists and track platform workflow and insurer decision updates."
        actions={
          <Button asChild size="sm">
            <Link href="/dashboard/claims/new">
              <Plus className="h-4 w-4" />
              Submit New Claim
            </Link>
          </Button>
        }
      />

      <AlertBox variant="info" title="Insurer Decision Authority">
        INFOVERSE tracks document completeness and workflow timestamps. Final claim approval, rejection, and settlement payouts are decided exclusively by the issuing insurer.
      </AlertBox>

      {list.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No Claims Submitted"
          description="Need to report an incident under an active policy? Submit a claim with supporting documents here."
          action={
            <Button asChild>
              <Link href="/dashboard/claims/new">Submit Claim</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {list.map((claim) => (
            <Card key={claim.id}>
              <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#9E0B22] dark:text-blue-400">
                      {claim.claim_number}
                    </span>
                    <StatusBadge status={claim.status} />
                    {claim.is_demo && <DemoDataBadge label="DEMO" />}
                  </div>
                  <p className="text-base font-bold">
                    {claim.claim_type} • {(claim.category as { name?: string } | null)?.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Policy: {(claim.user_policy as { policy_number?: string } | null)?.policy_number} • Incident Date:{" "}
                    {formatDate(claim.incident_date)}
                  </p>
                  {claim.insurer_decision_status && (
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Insurer Decision: {claim.insurer_decision_status} ({claim.insurer_decision_reference || "Pending ref"})
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <p className="text-sm font-semibold">
                    Requested: {formatInr(claim.requested_amount_inr)}
                  </p>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/claims/${claim.id}`}>Track Claim &amp; Docs</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
