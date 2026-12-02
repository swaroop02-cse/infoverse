"use client";

import * as React from "react";
import { Building2, CheckCircle2, CreditCard, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, SelectNative } from "@/components/ui/form-controls";
import { AlertBox } from "@/components/ui/feedback";
import { cn, formatInr } from "@/lib/utils";

export type DemoPaymentMethod = "phonepe" | "paytm" | "gpay" | "upi" | "card" | "netbanking";

const METHOD_OPTIONS: Array<{
  id: DemoPaymentMethod;
  label: string;
  sublabel: string;
  defaultUpi?: string;
  kind: "upi" | "card" | "bank";
}> = [
  { id: "phonepe", label: "PhonePe", sublabel: "Demo UPI", defaultUpi: "9876543210@ybl", kind: "upi" },
  { id: "paytm", label: "Paytm", sublabel: "Demo UPI", defaultUpi: "9876543210@paytm", kind: "upi" },
  { id: "gpay", label: "Google Pay", sublabel: "Demo UPI", defaultUpi: "demo@okaxis", kind: "upi" },
  { id: "upi", label: "Other UPI ID", sublabel: "Simulated", defaultUpi: "success@demo", kind: "upi" },
  { id: "card", label: "Debit / Credit Card", sublabel: "Test Card", kind: "card" },
  { id: "netbanking", label: "NetBanking", sublabel: "Demo Bank", kind: "bank" },
];

export function DemoCheckoutPanel({
  amountInr,
  referenceLabel,
  receiptNumber,
  submitting,
  onConfirm,
  onCancel,
}: {
  amountInr: number;
  referenceLabel: string;
  receiptNumber: string;
  submitting: boolean;
  onConfirm: (details: { method: DemoPaymentMethod; methodLabel: string }) => void;
  onCancel?: () => void;
}) {
  const [method, setMethod] = React.useState<DemoPaymentMethod>("phonepe");
  const [upiId, setUpiId] = React.useState("9876543210@ybl");
  const [bank, setBank] = React.useState("HDFC Demo Bank");

  const activeOption = METHOD_OPTIONS.find((m) => m.id === method) ?? METHOD_OPTIONS[0];

  function handleSelectMethod(next: DemoPaymentMethod) {
    setMethod(next);
    const found = METHOD_OPTIONS.find((m) => m.id === next);
    if (found?.defaultUpi) setUpiId(found.defaultUpi);
  }

  return (
    <div className="space-y-4 rounded-2xl border border-blue-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#111b33]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dbe4f8] pb-3 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#1746A2] dark:text-blue-400">
            Simulated Demo Checkout
          </p>
          <p className="text-xs text-slate-500">
            {referenceLabel} • Receipt {receiptNumber}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
          DEMO MODE • NO REAL FUNDS
        </span>
      </div>

      <div className="rounded-xl bg-[#F5F8FF] p-3.5 flex items-center justify-between dark:bg-slate-900">
        <span className="text-sm font-medium">Amount Payable</span>
        <span className="text-xl font-bold text-[#1746A2] dark:text-blue-400">
          {formatInr(amountInr)}
        </span>
      </div>

      <div className="space-y-2">
        <Label>Select Demo Payment Method</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {METHOD_OPTIONS.map((opt) => {
            const selected = method === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectMethod(opt.id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors cursor-pointer",
                  selected
                    ? "border-[#1746A2] bg-blue-50/70 text-[#101D3A] dark:border-blue-500 dark:bg-blue-950/40 dark:text-white"
                    : "border-[#dbe4f8] hover:border-blue-300 dark:border-slate-800"
                )}
              >
                {opt.kind === "upi" ? (
                  <Smartphone className="h-4 w-4 shrink-0 text-[#6D5DFB]" />
                ) : opt.kind === "card" ? (
                  <CreditCard className="h-4 w-4 shrink-0 text-[#1746A2]" />
                ) : (
                  <Building2 className="h-4 w-4 shrink-0 text-[#16A36A]" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{opt.label}</p>
                  <p className="text-[10px] text-slate-500 truncate">{opt.sublabel}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {activeOption.kind === "upi" && (
        <div className="space-y-1.5">
          <Label htmlFor="demo-upi-id">{activeOption.label} Demo UPI ID</Label>
          <Input
            id="demo-upi-id"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            placeholder="9876543210@ybl"
          />
          <p className="text-[11px] text-slate-500">
            Simulated {activeOption.label} handle for demo verification — no real UPI app debit occurs.
          </p>
        </div>
      )}

      {activeOption.kind === "card" && (
        <div className="rounded-xl border border-[#dbe4f8] bg-slate-50 p-3 text-xs space-y-1 dark:border-slate-800 dark:bg-slate-900">
          <p className="font-semibold">Simulated Test Card: •••• •••• •••• 4242</p>
          <p className="text-slate-500">Expiry: 12/29 • CVV: ••• (No real card charged)</p>
        </div>
      )}

      {activeOption.kind === "bank" && (
        <div>
          <Label htmlFor="demo-bank">Select Demo Bank</Label>
          <SelectNative
            id="demo-bank"
            className="mt-1.5"
            value={bank}
            onChange={(e) => setBank(e.target.value)}
          >
            <option value="HDFC Demo Bank">HDFC Demo Bank</option>
            <option value="SBI Demo Bank">SBI Demo Bank</option>
            <option value="ICICI Demo Bank">ICICI Demo Bank</option>
            <option value="Axis Demo Bank">Axis Demo Bank</option>
          </SelectNative>
        </div>
      )}

      <AlertBox variant="info" title="Demo Payment Verification">
        <ShieldCheck className="h-4 w-4 inline mr-1" />
        Clicking confirm invokes <code>payment-verify</code> in Demo Mode, records receipt{" "}
        <strong>{receiptNumber}</strong>, and moves your request to <strong>Awaiting Insurer</strong>.
      </AlertBox>

      <div className="flex flex-wrap gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button
          type="button"
          size="lg"
          variant="success"
          className="flex-1"
          disabled={submitting}
          onClick={() => onConfirm({ method, methodLabel: activeOption.label })}
        >
          <CheckCircle2 className="h-4 w-4" />
          {submitting
            ? "Verifying Demo Payment..."
            : `Pay ${formatInr(amountInr)} via ${activeOption.label} (Demo)`}
        </Button>
      </div>
    </div>
  );
}
