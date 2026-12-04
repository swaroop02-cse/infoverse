export type UpiAppId = "GOOGLE_PAY" | "PHONEPE" | "PAYTM" | "BHIM" | "UPI_ID";

export const SUPPORTED_UPI_APPS: Array<{
  id: UpiAppId;
  label: string;
  schemePrefix: string;
  hint: string;
}> = [
  { id: "GOOGLE_PAY", label: "Google Pay", schemePrefix: "tez://upi/pay", hint: "GPay / Tez" },
  { id: "PHONEPE", label: "PhonePe", schemePrefix: "phonepe://pay", hint: "PhonePe UPI" },
  { id: "PAYTM", label: "Paytm", schemePrefix: "paytmmp://pay", hint: "Paytm UPI" },
  { id: "BHIM", label: "BHIM UPI", schemePrefix: "upi://pay", hint: "NPCI BHIM" },
  { id: "UPI_ID", label: "Other UPI App", schemePrefix: "upi://pay", hint: "Any UPI ID" },
];

export function calculateGstBreakdown(basePremiumInr: number, gstRate = 0.18) {
  const safeBase = Math.max(0, Math.round(Number(basePremiumInr) * 100) / 100);
  const gstInr = Math.round(safeBase * gstRate * 100) / 100;
  const totalPayableInr = Math.round((safeBase + gstInr) * 100) / 100;
  return {
    basePremiumInr: safeBase,
    gstInr,
    totalPayableInr,
  };
}

export function isValidUpiId(upiId: string): boolean {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(upiId.trim());
}

export function isValidUtrNumber(utr: string): boolean {
  const cleaned = utr.trim();
  return /^[A-Za-z0-9]{10,24}$/.test(cleaned);
}

export function buildUpiIntentUri(params: {
  merchantUpiId: string;
  merchantName: string;
  amountInr: number;
  paymentCode: string;
  note?: string;
}): string {
  const query = new URLSearchParams({
    pa: params.merchantUpiId.trim(),
    pn: params.merchantName.trim().slice(0, 50),
    tr: params.paymentCode.trim(),
    tn: (params.note ?? `INFOVERSE ${params.paymentCode}`).slice(0, 60),
    am: params.amountInr.toFixed(2),
    cu: "INR",
  });
  return `upi://pay?${query.toString()}`;
}

export function buildAppSpecificUpiUri(appId: UpiAppId, standardUpiUri: string): string {
  const app = SUPPORTED_UPI_APPS.find((a) => a.id === appId);
  if (!app || app.schemePrefix === "upi://pay") {
    return standardUpiUri;
  }
  return standardUpiUri.replace(/^upi:\/\/pay/, app.schemePrefix);
}
