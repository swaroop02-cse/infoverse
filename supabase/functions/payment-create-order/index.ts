import {
  authenticateRequest,
  corsHeaders,
  errorResponse,
  getEnv,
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

    if (!applicationId && !renewalId) {
      return errorResponse("Either applicationId or renewalId is required.");
    }

    let amountInr = 0;
    let isDemo = true;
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
      if (!["SUBMITTED", "UNDER_REVIEW", "PAYMENT_PENDING", "ADDITIONAL_INFO_REQUIRED"].includes(app.status)) {
        return errorResponse(`Application in status ${app.status} cannot initiate payment.`, 409);
      }
      amountInr = Number(app.quoted_premium_inr);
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
      amountInr = Number(renewal.renewal_premium_inr);
      targetUserPolicyId = renewal.user_policy_id;
      referenceLabel = renewal.renewal_number;
    }

    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      return errorResponse("Invalid server-side premium amount.", 400);
    }

    const amountPaise = Math.round(amountInr * 100);
    const receiptNumber = `RCPT-${Date.now()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

    const rzpKeyId = getEnv("RAZORPAY_KEY_ID");
    const rzpKeySecret = getEnv("RAZORPAY_KEY_SECRET");
    const hasRazorpayCredentials = Boolean(
      rzpKeyId &&
        rzpKeySecret &&
        !rzpKeyId.includes("your_key") &&
        !rzpKeySecret.includes("your_razorpay"),
    );

    let gateway: "RAZORPAY" | "DEMO_TEST" = "DEMO_TEST";
    let razorpayOrderId = `order_demo_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;

    if (hasRazorpayCredentials) {
      const basicAuth = btoa(`${rzpKeyId}:${rzpKeySecret}`);
      const orderResp = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: receiptNumber,
          notes: {
            infoverse_ref: referenceLabel,
            user_id: auth.user.id,
          },
        }),
      });

      if (!orderResp.ok) {
        const errBody = await orderResp.text();
        return errorResponse(`Razorpay order creation failed: ${errBody}`, 502);
      }
      const orderJson = await orderResp.json();
      gateway = "RAZORPAY";
      razorpayOrderId = orderJson.id;
    }

    const { data: payment, error: insertErr } = await auth.serviceClient
      .from("payments")
      .insert({
        user_id: auth.user.id,
        application_id: applicationId ?? null,
        user_policy_id: targetUserPolicyId,
        renewal_id: renewalId ?? null,
        receipt_number: receiptNumber,
        gateway,
        razorpay_order_id: razorpayOrderId,
        amount_inr: amountInr,
        currency: "INR",
        status: "CREATED",
        is_demo: isDemo || gateway === "DEMO_TEST",
      })
      .select("id, receipt_number, gateway, razorpay_order_id, amount_inr, currency, status, is_demo")
      .single();

    if (insertErr || !payment) {
      return errorResponse(insertErr?.message ?? "Could not persist payment order.", 500);
    }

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
      payment,
      razorpayKeyId: gateway === "RAZORPAY" ? rzpKeyId : null,
      mode: gateway === "RAZORPAY" ? "RAZORPAY_TEST" : "DEMO_MODE",
      notice:
        gateway === "DEMO_TEST"
          ? "Razorpay credentials are not configured; running in explicit Demo Payment Test Mode. No real funds are processed."
          : "Razorpay order created successfully.",
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Unexpected error", 500);
  }
});
