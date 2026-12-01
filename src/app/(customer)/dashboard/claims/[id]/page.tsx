import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { AlertBox } from "@/components/ui/feedback";
import { SignedDownloadButton } from "@/components/dashboard/signed-download-button";
import { PrintAcknowledgementButton } from "@/components/dashboard/print-button";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDate, formatDateTime, formatInr } from "@/lib/utils";

export default async function CustomerClaimDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data: claim } = await supabase
    .from("claims")
    .select("*, user_policy:user_policy_id(policy_number), category:category_id(name)")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!claim) notFound();

  const [{ data: history }, { data: docs }] = await Promise.all([
    supabase
      .from("claim_status_history")
      .select("*")
      .eq("claim_id", claim.id)
      .order("changed_at", { ascending: true }),
    supabase
      .from("documents")
      .select("*")
      .eq("claim_id", claim.id)
      .eq("user_id", user.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link
          href="/dashboard/claims"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Claims
        </Link>
        <PrintAcknowledgementButton />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-sm font-bold text-[#1746A2] dark:text-blue-400">
            {claim.claim_number}
          </p>
          <h1 className="text-2xl font-bold">{claim.claim_type}</h1>
          <p className="text-xs text-slate-500">
            Submitted {formatDateTime(claim.submitted_at)} • Policy{" "}
            {(claim.user_policy as { policy_number?: string } | null)?.policy_number}
          </p>
        </div>
        <StatusBadge status={claim.status} />
      </div>

      <AlertBox variant="info" title="Insurer Decision Transparency">
        Platform tracking status: <strong>{claim.status.replace(/_/g, " ")}</strong>. Insurer adjudication decision:{" "}
        <strong>{claim.insurer_decision_status || "Pending insurer decision"}</strong>{" "}
        {claim.insurer_decision_reference ? `(Ref: ${claim.insurer_decision_reference})` : ""}. Final claim determinations are made solely by the insurer.
      </AlertBox>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Claim Details &amp; Remarks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <p><strong>Incident Date:</strong> {formatDate(claim.incident_date)}</p>
            <p><strong>Location:</strong> {claim.incident_location || "Not specified"}</p>
            <p><strong>Requested Amount:</strong> {formatInr(claim.requested_amount_inr)}</p>
            <p><strong>Approved / Settled Amount:</strong> {claim.approved_amount_inr ? formatInr(claim.approved_amount_inr) : "Pending insurer determination"}</p>
            <p className="pt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Description:</strong> {claim.incident_description}
            </p>
            {claim.customer_remarks && (
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <strong>Customer Remarks:</strong> {claim.customer_remarks}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#6D5DFB]" />
              Status Timeline
            </CardTitle>
            <CardDescription>Timestamped audit trail of claim progression</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(history ?? []).map((entry) => (
              <div
                key={entry.id}
                className="border-l-2 border-[#2563EB] pl-3 py-1 text-xs space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={entry.new_status} />
                  <span className="text-slate-400">{formatDateTime(entry.changed_at)}</span>
                </div>
                {entry.remarks && <p className="text-slate-600 dark:text-slate-300">{entry.remarks}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Uploaded Claim Documents (Private Vault)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {(docs ?? []).length === 0 ? (
            <p className="text-xs text-slate-500">No documents attached yet. Upload additional documents via My Documents.</p>
          ) : (
            (docs ?? []).map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dbe4f8] p-3 text-xs dark:border-slate-800"
              >
                <div>
                  <p className="font-semibold">{doc.file_name}</p>
                  <p className="text-slate-500">{Math.round(doc.file_size_bytes / 1024)} KB • {formatDateTime(doc.created_at)}</p>
                </div>
                <SignedDownloadButton documentId={doc.id} label="Secure Download" />
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
