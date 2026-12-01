import {
  authenticateRequest,
  corsHeaders,
  errorResponse,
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
    const claimId = body?.claimId as string | undefined;
    const customMessage = body?.message as string | undefined;

    if (!claimId) {
      return errorResponse("claimId is required.");
    }

    const { data: claim, error: claimErr } = await auth.serviceClient
      .from("claims")
      .select("id, claim_number, user_id, status, contact_email, contact_name, customer_remarks")
      .eq("id", claimId)
      .single();

    if (claimErr || !claim) {
      return errorResponse("Claim not found.", 404);
    }

    const isStaff = ["ADMIN", "SUPPORT_AGENT"].includes(auth.profile.role);
    if (claim.user_id !== auth.user.id && !isStaff) {
      return errorResponse("Forbidden.", 403);
    }

    const title = `Claim ${claim.claim_number}: ${claim.status.replace(/_/g, " ")}`;
    const message =
      customMessage ||
      claim.customer_remarks ||
      `Your claim ${claim.claim_number} status is now ${claim.status.replace(/_/g, " ")}. Note: final claim adjudication is performed by the insurer.`;

    const { data: prefs } = await auth.serviceClient
      .from("notification_preferences")
      .select("email_enabled, in_app_enabled")
      .eq("user_id", claim.user_id)
      .maybeSingle();

    let emailSent = false;
    if (prefs?.email_enabled !== false && claim.contact_email) {
      const emailRes = await sendTransactionalEmail({
        to: claim.contact_email,
        subject: `INFOVERSE — ${title}`,
        html: `<p>Hello ${claim.contact_name},</p>
          <p>${message}</p>
          <p><small>Claims decisions and settlements are made by the respective insurance provider.</small></p>`,
      });
      emailSent = emailRes.sent;
    }

    if (prefs?.in_app_enabled !== false) {
      await auth.serviceClient.from("notifications").insert({
        user_id: claim.user_id,
        type: claim.status === "DOCUMENTS_REQUIRED" ? "DOCUMENT_REQUEST" : "CLAIM_UPDATE",
        title,
        message,
        link_url: `/dashboard/claims/${claim.id}`,
        email_sent: emailSent,
        metadata: { claim_id: claim.id, claim_number: claim.claim_number, status: claim.status },
      });
    }

    return jsonResponse({ notified: true, emailSent });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Failed to send claim notification", 500);
  }
});
