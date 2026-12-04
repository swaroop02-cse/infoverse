"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Search, ShieldAlert, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, SelectNative } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { invokeEdgeFunction } from "@/lib/supabase/functions";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { formatDateTime, formatInr } from "@/lib/utils";
import type { RefundRequest, UserRole } from "@/types/database";

interface PaymentRow {
  id: string;
  payment_code?: string | null;
  receipt_number: string;
  gateway: string;
  upi_app: string | null;
  payer_upi_id: string | null;
  utr_number: string | null;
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
  refundRequests = [],
}: {
  actorId: string;
  actorRole: UserRole;
  payments: PaymentRow[];
  refundRequests?: RefundRequest[];
}) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const filtered = payments.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (p.payment_code ?? "").toLowerCase().includes(q) ||
      p.receipt_number.toLowerCase().includes(q) ||
      (p.utr_number ?? "").toLowerCase().includes(q) ||
      (p.customer?.email ?? "").toLowerCase().includes(q)
    );
  });

  async function handleAdminVerify(p: PaymentRow, decision: "VERIFIED" | "REJECTED") {
    if (actorRole !== "ADMIN") return;
    const notes = window.prompt(
      decision === "VERIFIED"
        ? `Confirm UTR ${p.utr_number || "N/A"} is settled in bank statement (optional note):`
        : "Enter reason for rejecting this UPI verification:",
      decision === "VERIFIED" ? "Verified against merchant UPI settlement" : "UTR not found in bank statement"
    );
    if (notes === null) return;

    setBusyId(p.id);
    try {
      const { error } = await invokeEdgeFunction("payment-verify", {
        action: "admin_verify",
        paymentId: p.id,
        decision,
        notes,
      });
      if (error) throw new Error(error);
      toast.success(`Payment ${p.payment_code || p.receipt_number} marked ${decision}.`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification action failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleBankApiVerify(p: PaymentRow) {
    setBusyId(p.id);
    try {
      const { data, error } = await invokeEdgeFunction<{ message?: string }>("payment-verify", {
        action: "bank_verify",
        paymentId: p.id,
      });
      if (error) throw new Error(error);
      toast.success(data?.message ?? "Bank verification check completed.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Bank verification unavailable.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRefundDecision(
    req: RefundRequest,
    status: "APPROVED" | "REJECTED" | "PROCESSED"
  ) {
    if (actorRole !== "ADMIN") return;
    const refundUtr =
      status === "PROCESSED"
        ? window.prompt("Enter bank refund UTR reference:") ?? ""
        : null;
    const notes = window.prompt("Admin review notes:", `Marked ${status}`) ?? "";

    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase
      .from("refund_requests")
      .update({
        status,
        reviewed_by: actorId,
        review_notes: notes,
        refund_utr: refundUtr || null,
      })
      .eq("id", req.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    if (status === "PROCESSED") {
      await supabase
        .from("payments")
        .update({
          status: "REFUNDED",
          refund_reference: refundUtr || req.refund_code,
          refund_amount_inr: req.amount_inr,
        })
        .eq("id", req.payment_id);
    }

    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: `REFUND_${status}`,
      entityType: "refund_requests",
      entityId: req.id,
      previousState: { status: req.status },
      newState: { status, refund_utr: refundUtr },
    });

    toast.success(`Refund ${req.refund_code} updated to ${status}.`);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search Payment ID, Receipt, UTR, or customer email..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <SelectNative
            className="sm:w-56"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="AWAITING_PAYMENT">Awaiting Payment</option>
            <option value="VERIFICATION_PENDING">Verification Pending</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </SelectNative>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#dbe4f8] bg-white dark:border-slate-800 dark:bg-[#111b33]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#dbe4f8] bg-[#F5F8FF] text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                <th className="p-4">Payment ID &amp; Method</th>
                <th className="p-4">Customer</th>
                <th className="p-4">UTR / Payer UPI</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Verification Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                  <td className="p-4 text-xs">
                    <p className="font-mono font-semibold">{p.payment_code || p.receipt_number}</p>
                    <p className="text-slate-500">
                      {p.upi_app || p.gateway} • {p.receipt_number}
                    </p>
                    {p.is_demo && <DemoDataBadge label="ILLUSTRATIVE" className="mt-1" />}
                  </td>
                  <td className="p-4 text-xs">
                    <p className="font-medium">{p.customer?.full_name}</p>
                    <p className="text-slate-500">{p.customer?.email}</p>
                  </td>
                  <td className="p-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                    <p>{p.utr_number || "No UTR yet"}</p>
                    {p.payer_upi_id && <p className="text-[11px] text-slate-400">{p.payer_upi_id}</p>}
                  </td>
                  <td className="p-4 font-bold">{formatInr(p.amount_inr)}</td>
                  <td className="p-4">
                    <StatusBadge status={p.status} />
                    <p className="text-[11px] text-slate-400 mt-1">
                      {formatDateTime(p.paid_at || p.created_at)}
                    </p>
                  </td>
                  <td className="p-4 text-right">
                    {actorRole === "ADMIN" &&
                      ["VERIFICATION_PENDING", "AWAITING_PAYMENT", "PENDING"].includes(p.status) && (
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Button
                            size="sm"
                            disabled={busyId === p.id}
                            onClick={() => handleAdminVerify(p, "VERIFIED")}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verify
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === p.id}
                            onClick={() => handleBankApiVerify(p)}
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Bank API
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={busyId === p.id}
                            onClick={() => handleAdminVerify(p, "REJECTED")}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Requests Section */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#101D3A] dark:text-white">
          Customer Refund Requests ({refundRequests.length})
        </h3>
        {refundRequests.length === 0 ? (
          <p className="text-xs text-slate-500">No refund requests submitted yet.</p>
        ) : (
          <div className="space-y-2">
            {refundRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dbe4f8] bg-white p-4 text-xs dark:border-slate-800 dark:bg-[#111b33]"
              >
                <div>
                  <p className="font-mono font-bold">
                    {req.refund_code} — {formatInr(req.amount_inr)}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">{req.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={req.status} />
                  {actorRole === "ADMIN" && req.status === "REQUESTED" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRefundDecision(req, "APPROVED")}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRefundDecision(req, "REJECTED")}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {actorRole === "ADMIN" && req.status === "APPROVED" && (
                    <Button size="sm" onClick={() => handleRefundDecision(req, "PROCESSED")}>
                      Mark Refunded
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
