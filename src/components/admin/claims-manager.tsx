"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, SelectNative, Textarea } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { SignedDownloadButton } from "@/components/dashboard/signed-download-button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { formatDate, formatInr } from "@/lib/utils";
import type { ClaimStatus, UserRole } from "@/types/database";

interface AdminClaimRow {
  id: string;
  claim_number: string;
  claim_type: string;
  incident_date: string;
  incident_description: string;
  requested_amount_inr: number | null;
  approved_amount_inr: number | null;
  status: ClaimStatus;
  insurer_decision_status: string | null;
  insurer_decision_reference: string | null;
  customer_remarks: string | null;
  internal_notes: string | null;
  customer: { full_name?: string; email?: string } | null;
  user_policy: { policy_number?: string } | null;
  docs: Array<{ id: string; file_name: string }>;
}

export function ClaimsManager({
  actorId,
  actorRole,
  claims,
}: {
  actorId: string;
  actorRole: UserRole;
  claims: AdminClaimRow[];
}) {
  const router = useRouter();
  const [statusMap, setStatusMap] = React.useState<Record<string, ClaimStatus>>({});
  const [remarksMap, setRemarksMap] = React.useState<Record<string, string>>({});
  const [internalMap, setInternalMap] = React.useState<Record<string, string>>({});
  const [insurerDecisionMap, setInsurerDecisionMap] = React.useState<Record<string, string>>({});
  const [insurerRefMap, setInsurerRefMap] = React.useState<Record<string, string>>({});
  const [approvedAmtMap, setApprovedAmtMap] = React.useState<Record<string, string>>({});

  async function saveClaimReview(claim: AdminClaimRow) {
    const nextStatus = statusMap[claim.id] ?? claim.status;
    const customerRemarks = remarksMap[claim.id] ?? claim.customer_remarks ?? "";
    const internalNotes = internalMap[claim.id] ?? claim.internal_notes ?? "";
    const insurerDecision = insurerDecisionMap[claim.id] ?? claim.insurer_decision_status ?? "";
    const insurerRef = insurerRefMap[claim.id] ?? claim.insurer_decision_reference ?? "";
    const approvedAmt = approvedAmtMap[claim.id] ?? (claim.approved_amount_inr ? String(claim.approved_amount_inr) : "");

    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase
        .from("claims")
        .update({
          status: nextStatus,
          customer_remarks: customerRemarks || null,
          internal_notes: internalNotes || null,
          insurer_decision_status: insurerDecision || null,
          insurer_decision_reference: insurerRef || null,
          approved_amount_inr: approvedAmt ? Number(approvedAmt) : null,
        })
        .eq("id", claim.id);

      if (error) throw error;

      if (nextStatus !== claim.status || customerRemarks) {
        await supabase.from("claim_status_history").insert({
          claim_id: claim.id,
          previous_status: claim.status,
          new_status: nextStatus,
          remarks: customerRemarks || `Status updated by ${actorRole}`,
          changed_by: actorId,
        });
      }

      await recordAdminAuditLog({
        actorId,
        actorRole,
        action: "CLAIM_REVIEWED",
        entityType: "claims",
        entityId: claim.id,
        previousState: { status: claim.status },
        newState: { status: nextStatus, insurerDecision, insurerRef },
      });

      await supabase.functions
        .invoke("claims-notify", { body: { claimId: claim.id, message: customerRemarks || undefined } })
        .catch(() => null);

      toast.success(`Claim ${claim.claim_number} updated.`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed updating claim.");
    }
  }

  return (
    <div className="space-y-5">
      {claims.map((claim) => (
        <Card key={claim.id}>
          <CardContent className="p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold">{claim.claim_number}</span>
                  <StatusBadge status={claim.status} />
                </div>
                <p className="font-bold text-base mt-1">{claim.claim_type}</p>
                <p className="text-xs text-slate-500">
                  Customer: {claim.customer?.full_name} ({claim.customer?.email}) • Policy{" "}
                  {claim.user_policy?.policy_number} • Incident {formatDate(claim.incident_date)} • Requested{" "}
                  {formatInr(claim.requested_amount_inr)}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 bg-[#F5F8FF] p-3 rounded-xl dark:bg-slate-900">
              {claim.incident_description}
            </p>

            {claim.docs.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {claim.docs.map((d) => (
                  <SignedDownloadButton key={d.id} documentId={d.id} label={d.file_name} />
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 border-t pt-4 dark:border-slate-800">
              <div>
                <Label>Platform Workflow Status</Label>
                <SelectNative
                  className="mt-1"
                  value={statusMap[claim.id] ?? claim.status}
                  onChange={(e) =>
                    setStatusMap((p) => ({ ...p, [claim.id]: e.target.value as ClaimStatus }))
                  }
                >
                  <option value="SUBMITTED">Submitted</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="DOCUMENTS_REQUIRED">Documents Required</option>
                  <option value="ADDITIONAL_INFO_REQUIRED">Additional Info Required</option>
                  <option value="FORWARDED_TO_INSURER">Forwarded to Insurer</option>
                  <option value="APPROVED">Approved (Insurer Recorded)</option>
                  <option value="REJECTED">Rejected (Insurer Recorded)</option>
                  <option value="SETTLED">Settled</option>
                </SelectNative>
              </div>
              <div>
                <Label>Recorded Insurer Decision</Label>
                <Input
                  className="mt-1"
                  placeholder="e.g. Approved / Query Raised"
                  value={insurerDecisionMap[claim.id] ?? claim.insurer_decision_status ?? ""}
                  onChange={(e) =>
                    setInsurerDecisionMap((p) => ({ ...p, [claim.id]: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Insurer Reference &amp; Settlement (₹)</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    placeholder="Insurer Ref"
                    value={insurerRefMap[claim.id] ?? claim.insurer_decision_reference ?? ""}
                    onChange={(e) => setInsurerRefMap((p) => ({ ...p, [claim.id]: e.target.value }))}
                  />
                  <Input
                    type="number"
                    placeholder="₹ Settled"
                    value={approvedAmtMap[claim.id] ?? (claim.approved_amount_inr ? String(claim.approved_amount_inr) : "")}
                    onChange={(e) => setApprovedAmtMap((p) => ({ ...p, [claim.id]: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label>Customer-Visible Remarks</Label>
                <Textarea
                  className="mt-1 min-h-[70px]"
                  value={remarksMap[claim.id] ?? claim.customer_remarks ?? ""}
                  onChange={(e) => setRemarksMap((p) => ({ ...p, [claim.id]: e.target.value }))}
                />
              </div>
              <div>
                <Label>Internal Staff Notes (Hidden from Customer)</Label>
                <Textarea
                  className="mt-1 min-h-[70px]"
                  value={internalMap[claim.id] ?? claim.internal_notes ?? ""}
                  onChange={(e) => setInternalMap((p) => ({ ...p, [claim.id]: e.target.value }))}
                />
              </div>
              <div className="flex items-end">
                <Button className="w-full" onClick={() => saveClaimReview(claim)}>
                  Update Claim &amp; Notify
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
