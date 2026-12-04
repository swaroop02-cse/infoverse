"use client";

import * as React from "react";
import QRCode from "qrcode";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Smartphone,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form-controls";
import { AlertBox } from "@/components/ui/feedback";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  buildAppSpecificUpiUri,
  isValidUtrNumber,
  SUPPORTED_UPI_APPS,
  type UpiAppId,
} from "@/lib/payments/upi";
import { cn, formatInr } from "@/lib/utils";

export interface DirectUpiOrderPayload {
  payment: {
    id: string;
    payment_code?: string | null;
    receipt_number: string;
    amount_inr: number;
    base_premium_inr?: number | null;
    gst_inr?: number | null;
    status: string;
  };
  upiIntentUri: string;
  breakdown?: {
    basePremiumInr: number;
    gstInr: number;
    totalPayableInr: number;
  };
  merchantConfig: {
    merchant_upi_id: string;
    merchant_display_name: string;
    merchant_qr_url?: string | null;
    supported_apps?: string[];
    payment_instructions?: string;
    is_placeholder?: boolean;
  };
}

export function DirectUpiCheckout({
  order,
  referenceLabel,
  submitting,
  onSubmitUtr,
  onCancel,
}: {
  order: DirectUpiOrderPayload;
  referenceLabel: string;
  submitting: boolean;
  onSubmitUtr: (payload: {
    paymentId: string;
    utrNumber: string;
    upiApp: UpiAppId;
    payerUpiId?: string;
    receiptDocumentId?: string;
  }) => Promise<void> | void;
  onCancel?: () => void;
}) {
  const [selectedApp, setSelectedApp] = React.useState<UpiAppId>("PHONEPE");
  const [payerUpiId, setPayerUpiId] = React.useState("");
  const [utrNumber, setUtrNumber] = React.useState("");
  const [qrDataUrl, setQrDataUrl] = React.useState<string>("");
  const [uploadingReceipt, setUploadingReceipt] = React.useState(false);
  const [receiptDocId, setReceiptDocId] = React.useState<string | undefined>();
  const [receiptName, setReceiptName] = React.useState<string>("");

  const baseAmount =
    order.breakdown?.basePremiumInr ??
    Number(order.payment.base_premium_inr ?? Math.round((order.payment.amount_inr / 1.18) * 100) / 100);
  const gstAmount =
    order.breakdown?.gstInr ??
    Number(order.payment.gst_inr ?? Math.round((order.payment.amount_inr - baseAmount) * 100) / 100);
  const totalPayable = order.breakdown?.totalPayableInr ?? Number(order.payment.amount_inr);
  const paymentRef = order.payment.payment_code || order.payment.receipt_number;

  React.useEffect(() => {
    let active = true;
    QRCode.toDataURL(order.upiIntentUri, {
      width: 240,
      margin: 2,
      color: { dark: "#1D1313", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [order.upiIntentUri]);

  const appIntentUri = buildAppSpecificUpiUri(selectedApp, order.upiIntentUri);

  async function handleCopyUpi() {
    try {
      await navigator.clipboard.writeText(order.merchantConfig.merchant_upi_id);
      toast.success("Merchant UPI ID copied.");
    } catch {
      toast.error("Unable to copy UPI ID.");
    }
  }

  async function handleReceiptUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Receipt file must be 5 MB or smaller.");
      return;
    }

    setUploadingReceipt(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in again to upload receipt.");

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${user.id}/upi-receipts/${Date.now()}-${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from("documents")
        .upload(storagePath, file, { contentType: file.type, upsert: false });
      if (uploadErr) throw new Error(uploadErr.message);

      const { data: docRow, error: docErr } = await supabase
        .from("documents")
        .insert({
          user_id: user.id,
          document_type: "PAYMENT_RECEIPT",
          bucket_name: "documents",
          file_name: file.name,
          storage_path: storagePath,
          mime_type: file.type || "application/octet-stream",
          file_size_bytes: file.size,
          uploaded_by: user.id,
        })
        .select("id")
        .single();

      if (docErr || !docRow) {
        throw new Error(docErr?.message ?? "Could not record receipt document.");
      }

      setReceiptDocId(docRow.id);
      setReceiptName(file.name);
      toast.success("Payment receipt uploaded securely.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Receipt upload failed.");
    } finally {
      setUploadingReceipt(false);
    }
  }

  async function handleSubmit() {
    if (!isValidUtrNumber(utrNumber)) {
      toast.error("Enter a valid 10–24 character UPI UTR / transaction reference number.");
      return;
    }
    await onSubmitUtr({
      paymentId: order.payment.id,
      utrNumber: utrNumber.trim(),
      upiApp: selectedApp,
      payerUpiId: payerUpiId.trim() || undefined,
      receiptDocumentId: receiptDocId,
    });
  }

  return (
    <div className="space-y-4 rounded-2xl border border-blue-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#1D1517]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6E2] pb-3 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9E0B22] dark:text-blue-400">
            Direct UPI Checkout (No Third-Party Gateway)
          </p>
          <p className="text-xs text-slate-500">
            {referenceLabel} • Payment ID: <span className="font-mono font-semibold">{paymentRef}</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
          DIRECT UPI • UTR VERIFIED
        </span>
      </div>

      {order.merchantConfig.is_placeholder && (
        <AlertBox variant="warning" title="Merchant UPI Placeholder Active">
          The administrator has not yet configured the live Merchant UPI ID in Admin Settings (
          <code className="font-mono">{order.merchantConfig.merchant_upi_id}</code>). Do not transfer real funds until the verified merchant UPI ID is configured.
        </AlertBox>
      )}

      {/* Premium, GST & Total Payable */}
      <div className="rounded-xl bg-[#F6ECE9] p-4 space-y-1.5 text-sm dark:bg-slate-900">
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>Base Premium</span>
          <span>{formatInr(baseAmount)}</span>
        </div>
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>GST (18%)</span>
          <span>{formatInr(gstAmount)}</span>
        </div>
        <div className="flex justify-between border-t border-[#EFE6E2] pt-2 text-base font-bold text-[#9E0B22] dark:border-slate-800 dark:text-blue-400">
          <span>Total Payable</span>
          <span>{formatInr(totalPayable)}</span>
        </div>
      </div>

      {/* UPI App Selector */}
      <div className="space-y-2">
        <Label>1. Select UPI Application</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SUPPORTED_UPI_APPS.map((app) => {
            const active = selectedApp === app.id;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => setSelectedApp(app.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border p-2.5 text-left transition-colors cursor-pointer",
                  active
                    ? "border-[#9E0B22] bg-blue-50/70 text-[#1D1313] dark:border-blue-500 dark:bg-blue-950/40 dark:text-white"
                    : "border-[#EFE6E2] hover:border-blue-300 dark:border-slate-800"
                )}
              >
                <Smartphone className="h-4 w-4 shrink-0 text-[#00A86B]" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{app.label}</p>
                  <p className="text-[10px] text-slate-500 truncate">{app.hint}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic QR Code & UPI Intent */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#EFE6E2] p-4 sm:grid-cols-12 dark:border-slate-800">
        <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-xl bg-white p-3 border border-slate-100">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`Dynamic UPI QR for ${paymentRef}`}
              className="h-44 w-44 rounded-lg"
            />
          ) : (
            <div className="flex h-44 w-44 items-center justify-center text-xs text-slate-400">
              <QrCode className="h-10 w-10" />
            </div>
          )}
          <span className="mt-1.5 text-[11px] font-medium text-slate-500">
            Dynamic QR • {formatInr(totalPayable)}
          </span>
        </div>

        <div className="sm:col-span-7 flex flex-col justify-between space-y-3 text-xs">
          <div className="space-y-1.5">
            <p className="font-semibold text-sm text-[#1D1313] dark:text-white">
              {order.merchantConfig.merchant_display_name}
            </p>
            <div className="flex items-center gap-2">
              <code className="rounded bg-slate-100 px-2 py-1 font-mono font-semibold dark:bg-slate-800">
                {order.merchantConfig.merchant_upi_id}
              </code>
              <Button type="button" variant="outline" size="sm" onClick={handleCopyUpi}>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {order.merchantConfig.payment_instructions}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={appIntentUri}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#9E0B22] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#123882]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Pay via {SUPPORTED_UPI_APPS.find((a) => a.id === selectedApp)?.label ?? "UPI App"}
            </a>
          </div>
        </div>
      </div>

      {/* UTR & Optional Receipt Submission */}
      <div className="space-y-3 rounded-xl border border-[#EFE6E2] bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          2. Submit UTR / Transaction Reference After Paying
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="upi-utr-number">12-Digit UTR / UPI Ref Number *</Label>
            <Input
              id="upi-utr-number"
              className="mt-1 font-mono"
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value)}
              placeholder="e.g. 432198765432"
              required
            />
          </div>
          <div>
            <Label htmlFor="payer-upi-id">Your UPI ID (Optional)</Label>
            <Input
              id="payer-upi-id"
              className="mt-1"
              value={payerUpiId}
              onChange={(e) => setPayerUpiId(e.target.value)}
              placeholder="name@okaxis / 9876543210@ybl"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="upi-receipt-upload">Upload Payment Receipt Screenshot (Optional)</Label>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <label
              htmlFor="upi-receipt-upload"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#EFE6E2] bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploadingReceipt ? "Uploading..." : "Choose Receipt Image / PDF"}
            </label>
            <input
              id="upi-receipt-upload"
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={handleReceiptUpload}
            />
            {receiptName && (
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Attached: {receiptName}
              </span>
            )}
          </div>
        </div>
      </div>

      <AlertBox variant="info" title="Honest Verification Policy">
        Submitting a UTR moves your payment to <strong>Verification Pending</strong>. Payments are never marked Verified from a screenshot, UPI link click, or UTR alone—actual verification by Admin or a bank-provided merchant API is required.
      </AlertBox>

      <div className="flex flex-wrap gap-2 justify-end pt-1">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="button" onClick={handleSubmit} disabled={submitting || uploadingReceipt}>
          <CheckCircle2 className="h-4 w-4" />
          {submitting ? "Submitting UTR..." : `Submit UTR for Verification (${formatInr(totalPayable)})`}
        </Button>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-[#16A36A]" />
        INFOVERSE never asks for your UPI PIN or banking passwords.
      </div>
    </div>
  );
}
