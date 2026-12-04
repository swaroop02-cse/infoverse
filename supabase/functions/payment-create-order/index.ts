import {
  authenticateRequest,
  corsHeaders,
  errorResponse,
  jsonResponse,
} from "../_shared/supabase.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const auth = await authenticateRequest(req);
    if (auth.error || !auth.user || !auth.serviceClient) {
      return errorResponse(auth.error ?? "Unauthorized", 401);
    }

    const body = await req.json();
    const applicationId = body?.applicationId as string | undefined;
    const renewalId = body?.renewalId as string | undefined;
    const upiApp = (body?.upiApp as string | undefined) || "PHONEPE";

    if (!applicationId && !renewalId) {
      return errorResponse("Either applicationId or renewalId is required.");
    }

    let basePremiumInr = 0;
    let isDemo = false;
    let targetUserPolicyId: string | null = null;
    let referenceLabel = "";

    if (applicationId) {
      const { data: app, error: appErr } = await auth.serviceClient
        .from("policy_applications")
        .select("id, user_id, application_number, quoted_premium_inr, status, is_demo")
        .eq("id", applicationId)
        .single();

      if (appErr || !app) {
        return errorResponse("Application not found.", 404);
      }
      if (app.user_id !== auth.user.id) {
        return errorResponse("Forbidden: you do not own this application.", 403);
      }
      if (
        ![
          "SUBMITTED",
          "DOCUMENTS_PENDING",
          "KYC_PENDING",
          "UNDER_REVIEW",
          "APPROVED",
          "PAYMENT_PENDING",
          "ADDITIONAL_INFO_REQUIRED",
        ].includes(app.status)
      ) {
        return errorResponse(`Application in status ${app.status} cannot initiate payment.`, 409);
      }
      basePremiumInr = Number(app.quoted_premium_inr);
      isDemo = Boolean(app.is_demo);
      referenceLabel = app.application_number;
    } else if (renewalId) {
      const { data: renewal, error: renErr } = await auth.serviceClient
        .from("renewals")
        .select("id, user_id, user_policy_id, renewal_number, renewal_premium_inr, status")
        .eq("id", renewalId)
        .single();

      if (renErr || !renewal) {
        return errorResponse("Renewal record not found.", 404);
      }
      if (renewal.user_id !== auth.user.id) {
        return errorResponse("Forbidden: you do not own this renewal.", 403);
      }
      basePremiumInr = Number(renewal.renewal_premium_inr);
      targetUserPolicyId = renewal.user_policy_id;
      referenceLabel = renewal.renewal_number;
    }

    if (!Number.isFinite(basePremiumInr) || basePremiumInr <= 0) {
      return errorResponse("Invalid server-side premium amount.", 400);
    }

    const gstInr = Math.round(basePremiumInr * 0.18 * 100) / 100;
    const totalPayableInr = Math.round((basePremiumInr + gstInr) * 100) / 100;

    // Load merchant UPI configuration from Supabase
    const { data: merchantConfig } = await auth.serviceClient
      .from("upi_merchant_configs")
      .select(
        "merchant_upi_id, merchant_display_name, merchant_qr_url, supported_apps, payment_instructions, bank_verification_enabled, is_placeholder",
      )
      .eq("id", 1)
      .maybeSingle();

    const merchantUpiId = merchantConfig?.merchant_upi_id || "configure-merchant@upi";
    const merchantDisplayName =
      merchantConfig?.merchant_display_name || "INFOVERSE Insurance Marketplace";

    const receiptNumber = `RCPT-${Date.now()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

    // Insert payment row first so DB trigger assigns atomic INF-PAY-YYYY-000001
    const { data: payment, error: insertErr } = await auth.serviceClient
      .from("payments")
      .insert({
        user_id: auth.user.id,
        application_id: applicationId ?? null,
        user_policy_id: targetUserPolicyId,
        renewal_id: renewalId ?? null,
        receipt_number: receiptNumber,
        gateway: "DIRECT_UPI",
        upi_app: upiApp,
        base_premium_inr: basePremiumInr,
        gst_inr: gstInr,
        amount_inr: totalPayableInr,
        currency: "INR",
        status: "AWAITING_PAYMENT",
        is_demo: isDemo,
      })
      .select("*")
      .single();

    if (insertErr || !payment) {
      return errorResponse(insertErr?.message ?? "Could not persist Direct UPI payment.", 500);
    }

    const payRef = payment.payment_code || payment.receipt_number;
    const params = new URLSearchParams({
      pa: merchantUpiId,
      pn: merchantDisplayName.slice(0, 50),
      tr: payRef,
      tn: `INFOVERSE ${referenceLabel}`.slice(0, 60),
      am: totalPayableInr.toFixed(2),
      cu: "INR",
    });
    const upiIntentUri = `upi://pay?${params.toString()}`;

    await auth.serviceClient
      .from("payments")
      .update({ upi_intent_uri: upiIntentUri })
      .eq("id", payment.id);

    if (applicationId) {
      await auth.serviceClient
        .from("policy_applications")
        .update({ status: "PAYMENT_PENDING" })
        .eq("id", applicationId);
    }
    if (renewalId) {
      await auth.serviceClient
        .from("renewals")
        .update({ status: "PAYMENT_PENDING" })
        .eq("id", renewalId);
    }

    return jsonResponse({
      payment: { ...payment, upi_intent_uri: upiIntentUri },
      upiIntentUri,
      breakdown: {
        basePremiumInr,
        gstInr,
        totalPayableInr,
      },
      merchantConfig: {
        merchant_upi_id: merchantUpiId,
        merchant_display_name: merchantDisplayName,
        merchant_qr_url: merchantConfig?.merchant_qr_url ?? null,
        supported_apps: merchantConfig?.supported_apps ?? [
          "Google Pay",
          "PhonePe",
          "Paytm",
          "BHIM UPI",
        ],
        payment_instructions:
          merchantConfig?.payment_instructions ??
          "Pay using any UPI app and submit your 12-digit UTR number for verification.",
        is_placeholder: merchantConfig?.is_placeholder ?? true,
        bank_verification_enabled: merchantConfig?.bank_verification_enabled ?? false,
      },
      mode: "DIRECT_UPI",
      notice:
        "Complete payment in your UPI app and submit your UTR number. Payment enters Verification Pending until confirmed by an administrator or bank API.",
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Unexpected error", 500);
  }
});
