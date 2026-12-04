import { CreditCard } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CustomerPaymentsClient } from "@/components/dashboard/customer-payments-client";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import type { PaymentRecord, RefundRequest } from "@/types/database";

export default async function CustomerPaymentsPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const [{ data: payments }, { data: refundRequests }] = await Promise.all([
    supabase
      .from("payments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("refund_requests")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const list = (payments ?? []) as PaymentRecord[];
  const refunds = (refundRequests ?? []) as RefundRequest[];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Direct UPI Ledger"
        title="My Payments, Receipts &amp; Refunds"
        description="Track Direct UPI transactions, UTR verification progress, generated receipts, and refund requests."
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title="No Payment Records"
          description="Your Direct UPI application and renewal transactions will appear here."
        />
      ) : (
        <CustomerPaymentsClient
          userId={user.id}
          payments={list}
          refundRequests={refunds}
        />
      )}

      <Card className="bg-[#F5F8FF]/60 dark:bg-slate-900/40">
        <CardContent className="p-4 text-xs text-slate-600 dark:text-slate-400">
          Security &amp; Verification Notice: INFOVERSE uses Direct UPI without third-party gateways and never stores UPI PINs or banking passwords. Payments remain in Verification Pending until confirmed by an administrator or a bank-provided merchant UPI verification API.
        </CardContent>
      </Card>
    </div>
  );
}
