import {
  corsHeaders,
  createServiceClient,
  errorResponse,
  getEnv,
  hmacSha256Hex,
  jsonResponse,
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
    const webhookSecret = getEnv("RAZORPAY_WEBHOOK_SECRET");
    if (!webhookSecret) {
      return errorResponse("RAZORPAY_WEBHOOK_SECRET not configured.", 500);
    }

    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    if (!signature) {
      return errorResponse("Missing x-razorpay-signature header.", 401);
    }

    const expectedSignature = await hmacSha256Hex(webhookSecret, rawBody);
    if (!timingSafeEqualHex(expectedSignature, signature)) {
      return errorResponse("Invalid webhook signature.", 401);
    }

    const payload = JSON.parse(rawBody);
    const eventId =
      req.headers.get("x-razorpay-event-id") ||
      `${payload?.event ?? "unknown"}_${payload?.created_at ?? Date.now()}_${payload?.payload?.payment?.entity?.id ?? crypto.randomUUID()}`;
    const eventType = String(payload?.event ?? "unknown");
    const paymentEntity = payload?.payload?.payment?.entity;
    const refundEntity = payload?.payload?.refund?.entity;
    const orderId = paymentEntity?.order_id ?? null;
    const razorpayPaymentId = paymentEntity?.id ?? refundEntity?.payment_id ?? null;

    const serviceClient = createServiceClient();

    // Idempotency check
    const { data: existingEvent } = await serviceClient
      .from("payment_webhook_events")
      .select("id")
      .eq("event_id", eventId)
      .maybeSingle();

    if (existingEvent) {
      return jsonResponse({ received: true, idempotentDuplicate: true });
    }

    await serviceClient.from("payment_webhook_events").insert({
      event_id: eventId,
      event_type: eventType,
      razorpay_order_id: orderId,
      razorpay_payment_id: razorpayPaymentId,
      payload,
      signature_verified: true,
    });

    if (eventType === "payment.captured" && orderId) {
      const { data: payment } = await serviceClient
        .from("payments")
        .update({
          status: "SUCCESSFUL",
          razorpay_payment_id: razorpayPaymentId,
          paid_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", orderId)
        .select("id, application_id, user_id")
        .maybeSingle();

      if (payment?.application_id) {
        await serviceClient
          .from("policy_applications")
          .update({ status: "AWAITING_INSURER" })
          .eq("id", payment.application_id)
          .in("status", ["PAYMENT_PENDING", "SUBMITTED", "PAYMENT_SUCCESSFUL"]);
      }
    } else if (eventType === "payment.failed" && orderId) {
      await serviceClient
        .from("payments")
        .update({ status: "FAILED" })
        .eq("razorpay_order_id", orderId);
    } else if (eventType === "refund.processed" && razorpayPaymentId) {
      await serviceClient
        .from("payments")
        .update({
          status: "REFUNDED",
          refund_reference: refundEntity?.id ?? null,
          refund_amount_inr: refundEntity?.amount ? Number(refundEntity.amount) / 100 : null,
        })
        .eq("razorpay_payment_id", razorpayPaymentId);
    }

    return jsonResponse({ received: true, eventType });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Webhook processing failed", 500);
  }
});
