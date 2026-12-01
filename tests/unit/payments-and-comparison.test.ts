import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/payments/razorpay";
import {
  buildComparisonSummary,
  fieldOrNotAvailable,
  validateComparablePolicies,
} from "@/lib/comparison/engine";
import { validateUploadFile } from "@/lib/validation/schemas";
import type { InsurancePolicy } from "@/types/database";

function makePolicy(overrides: Partial<InsurancePolicy>): InsurancePolicy {
  return {
    id: "p1",
    provider_id: "prov1",
    category_id: "cat-health",
    product_id: null,
    plan_code: "DEMO-1",
    name: "Plan One",
    slug: "plan-one",
    tagline: null,
    description: "Demo",
    annual_premium_inr: 10000,
    payment_frequency: "Annual",
    sum_insured_inr: 500000,
    duration_months: 12,
    eligibility_summary: "18-65",
    waiting_period_text: "30 days",
    deductible_text: "INR 0",
    copayment_text: "0%",
    sub_limits_text: "None",
    room_rent_limit_text: "Single AC",
    renewal_terms: "Lifelong",
    claim_process_summary: "Cashless",
    important_terms: "Demo",
    coverage_highlights: [],
    addons_available: [],
    is_demo: true,
    demo_label: "DEMO",
    is_featured: false,
    is_published: true,
    created_at: "",
    updated_at: "",
    ...overrides,
  };
}

describe("Payments, Document Upload Validation & Comparison Engine", () => {
  it("verifies valid Razorpay payment and webhook HMAC signatures and rejects tampering", () => {
    const secret = "rzp_test_secret_123";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const validSig = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: validSig,
        secret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: validSig.replace(/^./, validSig[0] === "a" ? "b" : "a"),
        secret,
      })
    ).toBe(false);

    const rawBody = JSON.stringify({ event: "payment.captured" });
    const webhookSecret = "whsec_test_999";
    const webhookSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signature: webhookSig,
        webhookSecret,
      })
    ).toBe(true);
  });

  it("rejects incompatible categories and >4 plans in comparison engine", () => {
    const h1 = makePolicy({ id: "h1", category_id: "health", annual_premium_inr: 8500 });
    const h2 = makePolicy({ id: "h2", category_id: "health", annual_premium_inr: 12000, sum_insured_inr: 1000000 });
    const car = makePolicy({ id: "c1", category_id: "car" });

    expect(validateComparablePolicies([h1, h2]).compatible).toBe(true);
    expect(validateComparablePolicies([h1, car]).compatible).toBe(false);
    expect(
      validateComparablePolicies([
        h1,
        h2,
        makePolicy({ id: "h3", category_id: "health" }),
        makePolicy({ id: "h4", category_id: "health" }),
        makePolicy({ id: "h5", category_id: "health" }),
      ]).compatible
    ).toBe(false);

    const summary = buildComparisonSummary([h1, h2]);
    expect(summary.lowestAnnualPremiumPolicyId).toBe("h1");
    expect(summary.highestCoveragePolicyId).toBe("h2");
    expect(summary.differingFieldKeys).toContain("annual_premium_inr");
    expect(fieldOrNotAvailable("")).toBe("Not available");
  });

  it("validates allowed document MIME types and 10MB file limit", () => {
    expect(validateUploadFile({ name: "bill.pdf", type: "application/pdf", size: 2048 }).valid).toBe(true);
    expect(validateUploadFile({ name: "script.exe", type: "application/x-msdownload", size: 1024 }).valid).toBe(false);
    expect(validateUploadFile({ name: "huge.pdf", type: "application/pdf", size: 15 * 1024 * 1024 }).valid).toBe(false);
  });
});
