import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { AlertBox } from "@/components/ui/feedback";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { PolicyDetailActions } from "@/components/dashboard/policy-detail-actions";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDate, formatInr, formatInrCompact } from "@/lib/utils";

export default async function CustomerPolicyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data: policy } = await supabase
    .from("user_policies")
    .select("*, policy:policy_id(*), provider:provider_id(*), category:category_id(*)")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!policy) notFound();

  const { data: relatedPayments } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", user.id)
    .or(`user_policy_id.eq.${policy.id},application_id.eq.${policy.application_id ?? "00000000-0000-0000-0000-000000000000"}`);

  const basePlan = policy.policy as {
    name?: string;
    plan_code?: string;
    waiting_period_text?: string;
    deductible_text?: string;
    copayment_text?: string;
    claim_process_summary?: string;
    important_terms?: string;
  } | null;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/policies"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline no-print"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Policies
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <StatusBadge status={policy.status} />
            {policy.is_demo && <DemoDataBadge label="DEMO RECORD" />}
          </div>
          <h1 className="text-2xl font-bold text-[#101D3A] dark:text-white">
            {basePlan?.name ?? "Insurance Policy"}
          </h1>
          <p className="text-sm text-slate-500 font-mono">
            Policy Number: {policy.policy_number}
          </p>
        </div>
        <div className="flex gap-2 no-print">
          {policy.status === "ACTIVE" && (
            <Button asChild size="sm">
              <Link href={`/dashboard/claims/new?policyId=${policy.id}`}>File a Claim</Link>
            </Button>
          )}
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/renewals">Manage Renewal</Link>
          </Button>
        </div>
      </div>

      {policy.cancellation_requested && (
        <AlertBox variant="warning" title="Cancellation Request Pending">
          Reason submitted: {policy.cancellation_reason}
        </AlertBox>
      )}

      <PolicyDetailActions
        policyId={policy.id}
        policyNumber={policy.policy_number}
        cancellationRequested={policy.cancellation_requested}
        status={policy.status}
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Policy Schedule Summary</CardTitle>
            <CardDescription>
              Provider: {(policy.provider as { name?: string } | null)?.name}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Category</span>
              <span className="font-medium">{(policy.category as { name?: string } | null)?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Sum Insured / Coverage</span>
              <span className="font-bold">{formatInrCompact(policy.coverage_inr)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Annual Premium</span>
              <span className="font-bold">{formatInr(policy.premium_inr)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Start Date</span>
              <span>{formatDate(policy.start_date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Expiry Date</span>
              <span>{formatDate(policy.expiry_date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Insurer Confirmation Ref</span>
              <span className="font-mono text-xs">{policy.insurer_confirmation_ref || "Awaiting Insurer"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Key Terms &amp; Claim Guide</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <p><strong>Waiting Periods:</strong> {basePlan?.waiting_period_text || "Not available"}</p>
            <p><strong>Deductible:</strong> {basePlan?.deductible_text || "Not available"}</p>
            <p><strong>Co-payment:</strong> {basePlan?.copayment_text || "Not available"}</p>
            <p><strong>Claim Procedure:</strong> {basePlan?.claim_process_summary || "Not available"}</p>
            <p><strong>Conditions:</strong> {basePlan?.important_terms || "Not available"}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Linked Payment Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {(relatedPayments ?? []).length === 0 ? (
            <p className="text-xs text-slate-500">No payments recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {(relatedPayments ?? []).map((pay) => (
                <div
                  key={pay.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dbe4f8] p-3 text-xs dark:border-slate-800"
                >
                  <div>
                    <p className="font-mono font-semibold">{pay.receipt_number}</p>
                    <p className="text-slate-500">
                      Gateway: {pay.gateway} • Paid: {formatDate(pay.paid_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{formatInr(pay.amount_inr)}</span>
                    <StatusBadge status={pay.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
