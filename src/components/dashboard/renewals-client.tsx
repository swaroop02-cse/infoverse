"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CreditCard, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { invokeEdgeFunction } from "@/lib/supabase/functions";
import { DemoCheckoutPanel } from "@/components/payments/demo-checkout-panel";
import { daysUntil, formatDate, formatInr } from "@/lib/utils";

interface RenewalRow {
  id: string;
  renewal_number: string;
  due_date: string;
  renewal_premium_inr: number;
  status: string;
  last_reminder_stage: number | null;
  user_policy: { policy_number?: string } | null;
}

export function RenewalsClient({ renewals }: { renewals: RenewalRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [pendingDemoOrder, setPendingDemoOrder] = React.useState<{
    renewalId: string;
    renewalNumber: string;
    paymentId: string;
    amountInr: number;
    receiptNumber: string;
  } | null>(null);

  async function handleRenewPay(r: RenewalRow) {
    setBusyId(r.id);
    try {
      const { data: orderData, error: orderErr } = await invokeEdgeFunction<{
        payment: { id: string; amount_inr: number; receipt_number: string };
        mode: string;
      }>("payment-create-order", { renewalId: r.id });
      if (orderErr || !orderData?.payment) {
        throw new Error(orderErr || "Could not create renewal payment order.");
      }

      if (orderData.mode === "DEMO_MODE") {
        setPendingDemoOrder({
          renewalId: r.id,
          renewalNumber: r.renewal_number,
          paymentId: orderData.payment.id,
          amountInr: Number(orderData.payment.amount_inr || r.renewal_premium_inr),
          receiptNumber: orderData.payment.receipt_number,
        });
      } else {
        toast.info("Razorpay order created; proceed in payment dialog.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Renewal payment failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDemoRenewal() {
    if (!pendingDemoOrder) return;
    setBusyId(pendingDemoOrder.renewalId);
    try {
      const { error: verifyErr } = await invokeEdgeFunction("payment-verify", {
        paymentId: pendingDemoOrder.paymentId,
        demo_confirm: true,
      });
      if (verifyErr) throw new Error(verifyErr);
      toast.success("Demo renewal payment recorded! Awaiting insurer renewal confirmation.");
      setPendingDemoOrder(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Demo renewal verification failed.");
    } finally {
      setBusyId(null);
    }
  }

  if (renewals.length === 0) {
    return (
      <EmptyState
        icon={<RefreshCw className="h-6 w-6" />}
        title="No Renewals Scheduled"
        description="Upcoming policy renewals and 30/15/7/0-day reminders appear here once you have active policies."
      />
    );
  }

  return (
    <div className="space-y-4">
      {renewals.map((r) => {
        const days = daysUntil(r.due_date);
        const canPay = ["UPCOMING", "REMINDER_SENT", "EXPIRED"].includes(r.status);

        return (
          <Card key={r.id}>
            <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold">{r.renewal_number}</span>
                  <StatusBadge status={r.status} />
                  {days !== null && (
                    <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                      {days >= 0 ? `${days} days remaining` : `${Math.abs(days)} days overdue`}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold">
                  Policy: {r.user_policy?.policy_number ?? "Policy"}
                </p>
                <p className="text-xs text-slate-500">
                  Due Date: {formatDate(r.due_date)} • Reminder Stage:{" "}
                  {r.last_reminder_stage !== null ? `${r.last_reminder_stage}-day notice` : "Pending"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <p className="text-base font-bold text-[#1746A2] dark:text-blue-400">
                  {formatInr(r.renewal_premium_inr)}
                </p>
                {canPay && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={busyId === r.id}
                    onClick={() => handleRenewPay(r)}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    {busyId === r.id ? "Processing..." : "Pay & Request Renewal"}
                  </Button>
                )}
              </div>
            </CardContent>
            {pendingDemoOrder?.renewalId === r.id && (
              <div className="border-t border-[#dbe4f8] p-4 dark:border-slate-800">
                <DemoCheckoutPanel
                  amountInr={pendingDemoOrder.amountInr}
                  referenceLabel={`Renewal ${pendingDemoOrder.renewalNumber}`}
                  receiptNumber={pendingDemoOrder.receiptNumber}
                  submitting={busyId === r.id}
                  onCancel={() => setPendingDemoOrder(null)}
                  onConfirm={() => handleConfirmDemoRenewal()}
                />
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
