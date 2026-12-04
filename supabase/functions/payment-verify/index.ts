import {
  authenticateRequest,
  corsHeaders,
  errorResponse,
  getEnv,
  jsonResponse,
  sendTransactionalEmail,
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
    const action = (body?.action as string | undefined) || "submit_utr";
    const paymentId = body?.paymentId as string | undefined;

    if (!paymentId) {
      return errorResponse("paymentId is required.", 400);
    }

    const { data: payment, error: pErr } = await auth.serviceClient
      .from("payments")
      .select("*")
      .eq("id", paymentId)
      .single();

    if (pErr || !payment) {
      return errorResponse("Payment record not found.", 404);
    }

    const nowIso = new Date().toISOString();

    // 1. Customer submits UTR + optional receipt upload -> ALWAYS sets VERIFICATION_PENDING (never VERIFIED!)
    if (action === "submit_utr") {
      if (payment.user_id !== auth.user.id) {
        return errorResponse("Forbidden: you do not own this payment.", 403);
      }
      if (["VERIFIED", "SUCCESSFUL", "REFUNDED"].includes(payment.status)) {
        return jsonResponse({
          payment,
          message: "Payment is already verified.",
        });
      }

      const utrNumber = String(body?.utrNumber ?? "").trim();
      const upiApp = String(body?.upiApp ?? payment.upi_app ?? "UPI_ID").trim();
      const payerUpiId = body?.payerUpiId ? String(body.payerUpiId).trim() : null;
      const receiptDocumentId = body?.receiptDocumentId ? String(body.receiptDocumentId).trim() : null;

      if (!/^[A-Za-z0-9]{10,24}$/.test(utrNumber)) {
        return errorResponse(
          "Please enter a valid 10–24 character UPI UTR / transaction reference number.",
          400,
        );
      }

      const { data: updated, error: upErr } = await auth.serviceClient
        .from("payments")
        .update({
          status: "VERIFICATION_PENDING",
          utr_number: utrNumber,
          upi_app: upiApp,
          payer_upi_id: payerUpiId,
          receipt_document_id: receiptDocumentId,
          paid_at: nowIso,
        })
        .eq("id", payment.id)
        .select("*")
        .single();

      if (upErr || !updated) {
        return errorResponse(upErr?.message ?? "Failed to submit UTR details.", 500);
      }

      if (payment.application_id) {
        await auth.serviceClient
          .from("policy_applications")
          .update({ status: "UNDER_REVIEW" })
          .eq("id", payment.application_id);
      }

      await auth.serviceClient.from("notifications").insert({
        user_id: auth.user.id,
        type: "PAYMENT_UPDATE",
        title: `UTR Submitted — Verification Pending (${updated.payment_code || updated.receipt_number})`,
        message: `Your UTR ${utrNumber} for INR ${updated.amount_inr} is queued for transaction verification. Payments are never auto-approved without verification.`,
        link_url: "/dashboard/payments",
        metadata: { payment_id: updated.id, utr_number: utrNumber },
      });

      return jsonResponse({
        payment: updated,
        message: "UTR submitted. Payment status is now Verification Pending.",
      });
    }

    // 2. Bank-provided merchant UPI transaction verification API interface (server-side only)
    if (action === "bank_verify") {
      if (payment.user_id !== auth.user.id && auth.profile.role !== "ADMIN") {
        return errorResponse("Forbidden.", 403);
      }
      const bankApiUrl = getEnv("BANK_UPI_API_URL");
      const bankApiKey = getEnv("BANK_UPI_API_KEY");
      if (!bankApiUrl || !bankApiKey) {
        return errorResponse(
          "Bank merchant UPI verification API is not configured. Please await Admin manual UTR verification.",
          501,
        );
      }

      const resp = await fetch(bankApiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${bankApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentCode: payment.payment_code || payment.receipt_number,
          utrNumber: payment.utr_number,
          amountInr: payment.amount_inr,
        }),
      });

      if (!resp.ok) {
        const text = await resp.text();
        return errorResponse(`Bank UPI verification returned ${resp.status}: ${text}`, 502);
      }

      const bankResult = await resp.json();
      if (!bankResult?.verified) {
        await auth.serviceClient
          .from("payments")
          .update({ bank_verification_status: "UNCONFIRMED" })
          .eq("id", payment.id);
        return jsonResponse({
          verified: false,
          message: "Bank API did not confirm settlement yet. Remains Verification Pending.",
        });
      }

      // Fall through to mark verified if bank explicitly verified it
      body.decision = "VERIFIED";
      body.notes = "Verified by configured Bank Merchant UPI API";
    }

    // 3. Admin manual verification (or bank-confirmed verification)
    if (action === "admin_verify" || (action === "bank_verify" && body?.decision === "VERIFIED")) {
      if (action === "admin_verify" && auth.profile.role !== "ADMIN") {
        return errorResponse("Forbidden: only ADMIN can verify or reject UPI payments.", 403);
      }

      const decision = String(body?.decision ?? "VERIFIED").toUpperCase();
      if (!["VERIFIED", "REJECTED", "FAILED"].includes(decision)) {
        return errorResponse("Invalid verification decision.", 400);
      }
      const notes = String(body?.notes ?? "").trim() || null;

      const { data: updatedPayment, error: upErr } = await auth.serviceClient
        .from("payments")
        .update({
          status: decision,
          verified_by: auth.user.id,
          verified_at: nowIso,
          verification_notes: notes,
          bank_verification_status: action === "bank_verify" ? "BANK_VERIFIED" : "ADMIN_VERIFIED",
        })
        .eq("id", payment.id)
        .select("*")
        .single();

      if (upErr || !updatedPayment) {
        return errorResponse(upErr?.message ?? "Failed to update payment verification.", 500);
      }

      if (decision === "VERIFIED") {
        if (payment.application_id) {
          const { data: app } = await auth.serviceClient
            .from("policy_applications")
            .update({
              status: "AWAITING_INSURER",
              submitted_at: nowIso,
            })
            .eq("id", payment.application_id)
            .select("id, user_id, policy_id, provider_id, category_id, quoted_premium_inr, sum_insured_inr, is_demo")
            .single();

          if (app) {
            const { data: existingPolicy } = await auth.serviceClient
              .from("user_policies")
              .select("id")
              .eq("application_id", app.id)
              .maybeSingle();

            if (!existingPolicy) {
              const pendingNumber = `PEND-${Date.now().toString().slice(-6)}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
              await auth.serviceClient.from("user_policies").insert({
                user_id: app.user_id,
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
      }

      await auth.serviceClient.from("notifications").insert({
        user_id: payment.user_id,
        type: "PAYMENT_UPDATE",
        title:
          decision === "VERIFIED"
            ? `Payment Verified (${updatedPayment.payment_code || updatedPayment.receipt_number})`
            : `Payment ${decision} (${updatedPayment.payment_code || updatedPayment.receipt_number})`,
        message:
          decision === "VERIFIED"
            ? `UPI payment of INR ${updatedPayment.amount_inr} (UTR: ${updatedPayment.utr_number || "N/A"}) has been verified. Receipt ${updatedPayment.receipt_number} is ready.`
            : `UPI payment verification was ${decision.toLowerCase()}. ${notes ?? "Please check your UTR details and retry."}`,
        link_url: "/dashboard/payments",
        metadata: {
          payment_id: updatedPayment.id,
          receipt_number: updatedPayment.receipt_number,
          decision,
        },
      });

      await auth.serviceClient.from("audit_logs").insert({
        actor_id: auth.user.id,
        actor_role: auth.profile.role,
        action: `UPI_PAYMENT_${decision}`,
        entity_type: "payments",
        entity_id: updatedPayment.id,
        new_state: { status: decision, utr_number: updatedPayment.utr_number, notes },
      });

      const { data: customer } = await auth.serviceClient
        .from("profiles")
        .select("email, full_name")
        .eq("id", payment.user_id)
        .maybeSingle();

      if (customer?.email) {
        await sendTransactionalEmail({
          to: customer.email,
          subject: `INFOVERSE Payment ${decision} — ${updatedPayment.payment_code || updatedPayment.receipt_number}`,
          html: `<p>Hello ${customer.full_name},</p>
            <p>Your UPI payment of <strong>INR ${updatedPayment.amount_inr}</strong> (UTR: <strong>${updatedPayment.utr_number || "N/A"}</strong>) is now <strong>${decision}</strong>.</p>
            <p>Receipt: <strong>${updatedPayment.receipt_number}</strong>.</p>`,
        });
      }

      return jsonResponse({
        payment: updatedPayment,
        message: `Payment marked ${decision}.`,
      });
    }

    return errorResponse("Unsupported action.", 400);
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Unexpected error", 500);
  }
});
