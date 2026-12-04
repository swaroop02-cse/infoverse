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
import { DirectUpiCheckout, type DirectUpiOrderPayload } from "@/components/payments/direct-upi-checkout";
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
  const [pendingUpiOrder, setPendingUpiOrder] = React.useState<{
    renewalId: string;
    renewalNumber: string;
    order: DirectUpiOrderPayload;
  } | null>(null);

  async function handleRenewPay(r: RenewalRow) {
    setBusyId(r.id);
    try {
      const { data: orderData, error: orderErr } = await invokeEdgeFunction<DirectUpiOrderPayload>(
        "payment-create-order",
        { renewalId: r.id }
      );
      if (orderErr || !orderData?.payment) {
        throw new Error(orderErr || "Could not create Direct UPI renewal payment.");
      }

      setPendingUpiOrder({
        renewalId: r.id,
        renewalNumber: r.renewal_number,
        order: orderData,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Renewal payment initiation failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleSubmitRenewalUtr(payload: {
    paymentId: string;
    utrNumber: string;
    upiApp: string;
    payerUpiId?: string;
    receiptDocumentId?: string;
  }) {
    if (!pendingUpiOrder) return;
    setBusyId(pendingUpiOrder.renewalId);
    try {
      const { error: verifyErr } = await invokeEdgeFunction("payment-verify", {
        action: "submit_utr",
        ...payload,
      });
      if (verifyErr) throw new Error(verifyErr);
      toast.success("UTR submitted! Payment is Verification Pending until confirmed.");
      setPendingUpiOrder(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "UTR submission failed.");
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
                    {busyId === r.id ? "Processing..." : "Pay via Direct UPI"}
                  </Button>
                )}
              </div>
            </CardContent>
            {pendingUpiOrder?.renewalId === r.id && (
              <div className="border-t border-[#dbe4f8] p-4 dark:border-slate-800">
                <DirectUpiCheckout
                  order={pendingUpiOrder.order}
                  referenceLabel={`Renewal ${pendingUpiOrder.renewalNumber}`}
                  submitting={busyId === r.id}
                  onCancel={() => setPendingUpiOrder(null)}
                  onSubmitUtr={handleSubmitRenewalUtr}
                />
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
