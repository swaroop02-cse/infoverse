"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { formatDateTime, formatInr } from "@/lib/utils";
import type { PaymentRecord, RefundRequest } from "@/types/database";

export function CustomerPaymentsClient({
  userId,
  payments,
  refundRequests,
}: {
  userId: string;
  payments: PaymentRecord[];
  refundRequests: RefundRequest[];
}) {
  const router = useRouter();
  const [selectedPayment, setSelectedPayment] = React.useState<PaymentRecord | null>(null);
  const [reason, setReason] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleRefundSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPayment) return;
    if (reason.trim().length < 8) {
      toast.error("Please describe the refund reason (minimum 8 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.from("refund_requests").insert({
        payment_id: selectedPayment.id,
        user_id: userId,
        amount_inr: selectedPayment.amount_inr,
        reason: reason.trim(),
        status: "REQUESTED",
      });

      if (error) throw new Error(error.message);
      toast.success("Refund request submitted for review.");
      setSelectedPayment(null);
      setReason("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit refund request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-2xl border border-[#EFE6E2] bg-white shadow-xs dark:border-slate-800 dark:bg-[#1D1517]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#EFE6E2] bg-[#F6ECE9] text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/70">
              <th className="p-4">Payment ID / Receipt</th>
              <th className="p-4">UPI Method</th>
              <th className="p-4">UTR Reference</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((pay) => {
              const canRefund = ["VERIFIED", "SUCCESSFUL"].includes(pay.status);
              return (
                <tr key={pay.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="p-4 font-mono text-xs font-semibold">
                    <p>{pay.payment_code || pay.receipt_number}</p>
                    <p className="text-[11px] font-normal text-slate-500">{pay.receipt_number}</p>
                    {pay.is_demo && <DemoDataBadge label="ILLUSTRATIVE" className="mt-1" />}
                  </td>
                  <td className="p-4 text-xs">
                    <p className="font-medium">{pay.upi_app || pay.gateway}</p>
                    {pay.payer_upi_id && <p className="text-slate-500">{pay.payer_upi_id}</p>}
                  </td>
                  <td className="p-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                    {pay.utr_number || "Awaiting UTR"}
                  </td>
                  <td className="p-4 font-bold">{formatInr(pay.amount_inr)}</td>
                  <td className="p-4 text-xs text-slate-500">
                    {formatDateTime(pay.paid_at || pay.created_at)}
                  </td>
                  <td className="p-4">
                    <StatusBadge status={pay.status} />
                  </td>
                  <td className="p-4 text-right">
                    {canRefund && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedPayment(pay)}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Request Refund
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedPayment && (
        <Card className="border-[#9E0B22]">
          <CardHeader>
            <CardTitle className="text-base">
              Request Refund for {selectedPayment.payment_code || selectedPayment.receipt_number}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRefundSubmit} className="space-y-3">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Original Amount: <strong>{formatInr(selectedPayment.amount_inr)}</strong> • UTR:{" "}
                <span className="font-mono">{selectedPayment.utr_number || "N/A"}</span>
              </div>
              <div>
                <Label htmlFor="refund-reason">Refund Reason</Label>
                <Input
                  id="refund-reason"
                  className="mt-1"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Policy cancelled within free-look period or duplicate UPI transfer"
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Refund Request"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedPayment(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {refundRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">My Refund Requests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {refundRequests.map((ref) => (
              <div
                key={ref.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE6E2] p-3 text-xs dark:border-slate-800"
              >
                <div>
                  <p className="font-mono font-bold">{ref.refund_code}</p>
                  <p className="text-slate-600 dark:text-slate-400">{ref.reason}</p>
                  {ref.review_notes && (
                    <p className="text-slate-500 mt-1">Admin note: {ref.review_notes}</p>
                  )}
                </div>
                <div className="text-right space-y-1">
                  <p className="font-bold">{formatInr(ref.amount_inr)}</p>
                  <StatusBadge status={ref.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
