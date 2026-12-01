"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, SelectNative } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { formatDateTime, formatInr } from "@/lib/utils";
import type { UserRole } from "@/types/database";

interface PaymentRow {
  id: string;
  receipt_number: string;
  gateway: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  amount_inr: number;
  status: string;
  is_demo: boolean;
  refund_reference: string | null;
  paid_at: string | null;
  created_at: string;
  customer: { full_name?: string; email?: string } | null;
}

export function PaymentsManager({
  actorId,
  actorRole,
  payments,
}: {
  actorId: string;
  actorRole: UserRole;
  payments: PaymentRow[];
}) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const filtered = payments.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.receipt_number.toLowerCase().includes(q) ||
      (p.razorpay_order_id ?? "").toLowerCase().includes(q) ||
      (p.customer?.email ?? "").toLowerCase().includes(q)
    );
  });

  async function markRefunded(p: PaymentRow) {
    if (actorRole !== "ADMIN") return;
    const defaultRef = `RFND-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const ref = window.prompt("Enter Razorpay or Insurer Refund Reference ID:", defaultRef);
    if (!ref) return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("payments")
      .update({
        status: "REFUNDED",
        refund_reference: ref,
        refund_amount_inr: p.amount_inr,
      })
      .eq("id", p.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: "PAYMENT_REFUND_RECORDED",
      entityType: "payments",
      entityId: p.id,
      previousState: { status: p.status },
      newState: { status: "REFUNDED", refund_reference: ref },
    });
    toast.success("Refund recorded.");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search receipt, order ID, or customer email..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <SelectNative className="sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="CREATED">Created</option>
          <option value="PENDING">Pending</option>
          <option value="SUCCESSFUL">Successful</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </SelectNative>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#dbe4f8] bg-white dark:border-slate-800 dark:bg-[#111b33]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#dbe4f8] bg-[#F5F8FF] text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <th className="p-4">Receipt &amp; Gateway</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Order / Payment ID</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="p-4 text-xs">
                  <p className="font-mono font-semibold">{p.receipt_number}</p>
                  <p className="text-slate-500">{p.gateway}</p>
                  {p.is_demo && <DemoDataBadge label="DEMO" className="mt-1" />}
                </td>
                <td className="p-4 text-xs">
                  <p className="font-medium">{p.customer?.full_name}</p>
                  <p className="text-slate-500">{p.customer?.email}</p>
                </td>
                <td className="p-4 font-mono text-xs text-slate-500">
                  <p>{p.razorpay_order_id || "—"}</p>
                  <p>{p.razorpay_payment_id || ""}</p>
                </td>
                <td className="p-4 font-bold">{formatInr(p.amount_inr)}</td>
                <td className="p-4">
                  <StatusBadge status={p.status} />
                  <p className="text-[11px] text-slate-400 mt-1">{formatDateTime(p.paid_at || p.created_at)}</p>
                </td>
                <td className="p-4 text-right">
                  {actorRole === "ADMIN" && p.status === "SUCCESSFUL" && (
                    <Button size="sm" variant="outline" onClick={() => markRefunded(p)}>
                      Track Refund
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
