import { CreditCard } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { DemoDataBadge, SectionHeader } from "@/components/brand/infoverse-logo";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDateTime, formatInr } from "@/lib/utils";

export default async function CustomerPaymentsPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const list = payments ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Payment Ledger"
        title="My Payments & Receipts"
        description="Track Razorpay test/live payments, demo payment confirmations, and refund records."
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No Payment Records"
          description="Your verified application and renewal transactions will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#dbe4f8] bg-white shadow-xs dark:border-slate-800 dark:bg-[#111b33]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#dbe4f8] bg-[#F5F8FF] text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/70">
                <th className="p-4">Receipt No.</th>
                <th className="p-4">Gateway</th>
                <th className="p-4">Order / Payment ID</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((pay) => (
                <tr key={pay.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="p-4 font-mono text-xs font-semibold">
                    {pay.receipt_number}
                    {pay.is_demo && <DemoDataBadge label="DEMO" className="ml-2" />}
                  </td>
                  <td className="p-4 text-xs">{pay.gateway}</td>
                  <td className="p-4 font-mono text-xs text-slate-500">
                    <p>{pay.razorpay_order_id || "—"}</p>
                    <p>{pay.razorpay_payment_id || ""}</p>
                  </td>
                  <td className="p-4 font-bold">{formatInr(pay.amount_inr)}</td>
                  <td className="p-4 text-xs text-slate-500">
                    {formatDateTime(pay.paid_at || pay.created_at)}
                  </td>
                  <td className="p-4">
                    <StatusBadge status={pay.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Card className="bg-[#F5F8FF]/60 dark:bg-slate-900/40">
        <CardContent className="p-4 text-xs text-slate-600 dark:text-slate-400">
          Security notice: INFOVERSE never stores card numbers, CVVs, or UPI PINs. All Razorpay payment signatures and webhooks are verified server-side inside Supabase Edge Functions.
        </CardContent>
      </Card>
    </div>
  );
}
