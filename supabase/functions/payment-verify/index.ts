import {
  authenticateRequest,
  corsHeaders,
  errorResponse,
  getEnv,
  hmacSha256Hex,
  jsonResponse,
  sendTransactionalEmail,
  timingSafeEqualHex,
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
    if (auth.error || !auth.user || !auth.profile || !auth.serviceClient) {
      return errorResponse(auth.error ?? "Unauthorized", 401);
    }

    const body = await req.json();
    const paymentId = body?.paymentId as string | undefined;
    const razorpayOrderId = body?.razorpay_order_id as string | undefined;
    const razorpayPaymentId = body?.razorpay_payment_id as string | undefined;
    const razorpaySignature = body?.razorpay_signature as string | undefined;
    const demoConfirm = Boolean(body?.demo_confirm);

    if (!paymentId) {
      return errorResponse("paymentId is required.");
    }

    const { data: payment, error: pErr } = await auth.serviceClient
      .from("payments")
      .select("*")
      .eq("id", paymentId)
      .single();

    if (pErr || !payment) {
      return errorResponse("Payment record not found.", 404);
    }
    if (payment.user_id !== auth.user.id) {
      return errorResponse("Forbidden: you do not own this payment.", 403);
    }
    if (payment.status === "SUCCESSFUL") {
      return jsonResponse({
        payment,
        alreadyVerified: true,
        message: "Payment already verified.",
      });
    }

    let verifiedPaymentId = razorpayPaymentId ?? "";
    let verifiedSignature = razorpaySignature ?? "";

    if (payment.gateway === "RAZORPAY") {
      const secret = getEnv("RAZORPAY_KEY_SECRET");
      if (!secret) {
        return errorResponse("Server payment secret is missing.", 500);
      }
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return errorResponse("Missing Razorpay signature verification payload.", 400);
      }
      if (razorpayOrderId !== payment.razorpay_order_id) {
        return errorResponse("Order ID mismatch.", 400);
      }

      const expectedSignature = await hmacSha256Hex(
        secret,
        `${razorpayOrderId}|${razorpayPaymentId}`,
      );
      if (!timingSafeEqualHex(expectedSignature, razorpaySignature)) {
        await auth.serviceClient
          .from("payments")
          .update({ status: "FAILED" })
          .eq("id", payment.id);
        return errorResponse("Invalid Razorpay payment signature.", 400);
      }
    } else if (payment.gateway === "DEMO_TEST") {
      if (!demoConfirm) {
        return errorResponse("Explicit demo confirmation is required.", 400);
      }
      verifiedPaymentId = `pay_demo_${crypto.randomUUID().replace(/-/g, "").slice(0, 14)}`;
      verifiedSignature = "DEMO_MODE_VERIFIED_NO_REAL_FUNDS";
    }

    const nowIso = new Date().toISOString();

    const { data: updatedPayment, error: upErr } = await auth.serviceClient
      .from("payments")
      .update({
        status: "SUCCESSFUL",
        razorpay_payment_id: verifiedPaymentId,
        razorpay_signature: verifiedSignature,
        paid_at: nowIso,
      })
      .eq("id", payment.id)
      .select("*")
      .single();

    if (upErr || !updatedPayment) {
      return errorResponse(upErr?.message ?? "Failed to update payment status.", 500);
    }

    // IMPORTANT RULE:
    // Payment success does NOT automatically set a policy to Active!
    // Move application to AWAITING_INSURER and user_policy (if created as pending) to AWAITING_PROVIDER.
    if (payment.application_id) {
      const { data: app } = await auth.serviceClient
        .from("policy_applications")
        .update({
          status: "AWAITING_INSURER",
          submitted_at: nowIso,
        })
        .eq("id", payment.application_id)
        .select("id, application_number, policy_id, provider_id, category_id, quoted_premium_inr, sum_insured_inr, is_demo")
        .single();

      if (app) {
        // Check if a pending user_policy entry exists; if not, create one in AWAITING_PROVIDER (NOT ACTIVE!)
        const { data: existingPolicy } = await auth.serviceClient
          .from("user_policies")
          .select("id")
          .eq("application_id", app.id)
          .maybeSingle();

        if (!existingPolicy) {
          const pendingNumber = `PEND-${Date.now().toString().slice(-6)}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
          await auth.serviceClient.from("user_policies").insert({
            user_id: auth.user.id,
            application_id: app.id,
            policy_id: app.policy_id,
            provider_id: app.provider_id,
            category_id: app.category_id,
            policy_number: pendingNumber,
            status: "AWAITING_PROVIDER",
            premium_inr: app.quoted_premium_inr,
            coverage_inr: app.sum_insured_inr,
            is_demo: app.is_demo,
          });
        }
      }
    }

    if (payment.renewal_id) {
      await auth.serviceClient
        .from("renewals")
        .update({ status: "REQUESTED" })
        .eq("id", payment.renewal_id);
    }

    await auth.serviceClient.from("notifications").insert({
      user_id: auth.user.id,
      type: "PAYMENT_UPDATE",
      title: `Payment Recorded (${updatedPayment.receipt_number})`,
      message:
        updatedPayment.gateway === "DEMO_TEST"
          ? `Demo payment of INR ${updatedPayment.amount_inr} recorded. Your application is now awaiting insurer confirmation (not yet active).`
          : `Payment of INR ${updatedPayment.amount_inr} verified. Your application is now awaiting insurer confirmation.`,
      link_url: "/dashboard/payments",
      metadata: {
        payment_id: updatedPayment.id,
        receipt_number: updatedPayment.receipt_number,
        is_demo: updatedPayment.is_demo,
      },
    });

    await auth.serviceClient.from("audit_logs").insert({
      actor_id: auth.user.id,
      actor_role: auth.profile.role,
      action: "PAYMENT_VERIFIED",
      entity_type: "payments",
      entity_id: updatedPayment.id,
      new_state: {
        status: "SUCCESSFUL",
        gateway: updatedPayment.gateway,
        is_demo: updatedPayment.is_demo,
      },
    });

    await sendTransactionalEmail({
      to: auth.profile.email,
      subject: `INFOVERSE Payment Confirmation — ${updatedPayment.receipt_number}`,
      html: `<p>Hello ${auth.profile.full_name},</p>
        <p>Your ${updatedPayment.is_demo ? "demo " : ""}payment of <strong>INR ${updatedPayment.amount_inr}</strong> has been recorded (Receipt: <strong>${updatedPayment.receipt_number}</strong>).</p>
        <p>Please note: policy coverage becomes active only after verified insurer processing and issuance confirmation.</p>`,
    });

    return jsonResponse({
      payment: updatedPayment,
      message: "Payment verified and application moved to Awaiting Insurer confirmation.",
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Unexpected error", 500);
  }
});
