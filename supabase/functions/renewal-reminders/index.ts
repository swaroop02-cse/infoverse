import {
  authenticateRequest,
  corsHeaders,
  createServiceClient,
  errorResponse,
  getEnv,
  jsonResponse,
  sendTransactionalEmail,
} from "../_shared/supabase.ts";

const STAGES = [30, 15, 7, 0] as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const cronSecret = getEnv("INTERNAL_CRON_SECRET");
    const providedCronSecret = req.headers.get("x-cron-secret");

    let authorized = false;
    if (cronSecret && providedCronSecret && providedCronSecret === cronSecret) {
      authorized = true;
    } else {
      const auth = await authenticateRequest(req);
      if (auth.profile?.role === "ADMIN") {
        authorized = true;
      }
    }

    if (!authorized) {
      return errorResponse("Forbidden: valid cron secret or ADMIN role required.", 403);
    }

    const serviceClient = createServiceClient();
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const { data: renewals, error: renErr } = await serviceClient
      .from("renewals")
      .select(`
        id,
        user_id,
        renewal_number,
        due_date,
        renewal_premium_inr,
        status,
        last_reminder_stage,
        profiles:user_id ( full_name, email ),
        user_policies:user_policy_id ( policy_number )
      `)
      .in("status", ["UPCOMING", "REMINDER_SENT"]);

    if (renErr) {
      return errorResponse(renErr.message, 500);
    }

    let remindersDispatched = 0;

    for (const renewal of renewals ?? []) {
      const due = new Date(`${renewal.due_date}T00:00:00Z`);
      const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      const matchedStage = STAGES.find((stage) => diffDays <= stage && (renewal.last_reminder_stage === null || renewal.last_reminder_stage > stage));
      if (matchedStage === undefined) continue;

      const { data: prefs } = await serviceClient
        .from("notification_preferences")
        .select("*")
        .eq("user_id", renewal.user_id)
        .maybeSingle();

      const stageEnabled =
        (matchedStage === 30 && prefs?.remind_30_days !== false) ||
        (matchedStage === 15 && prefs?.remind_15_days !== false) ||
        (matchedStage === 7 && prefs?.remind_7_days !== false) ||
        (matchedStage === 0 && prefs?.remind_on_expiry !== false);

      if (!stageEnabled) continue;

      const profile = Array.isArray(renewal.profiles) ? renewal.profiles[0] : renewal.profiles;
      const policy = Array.isArray(renewal.user_policies) ? renewal.user_policies[0] : renewal.user_policies;

      const title =
        matchedStage === 0
          ? `Policy Renewal Due Today (${policy?.policy_number ?? renewal.renewal_number})`
          : `Renewal Reminder: ${matchedStage} Days Left (${policy?.policy_number ?? renewal.renewal_number})`;
      const message = `Your policy ${policy?.policy_number ?? ""} renewal (${renewal.renewal_number}) is due on ${renewal.due_date}. Estimated renewal premium: INR ${renewal.renewal_premium_inr}.`;

      let emailSent = false;
      if (prefs?.email_enabled !== false && profile?.email) {
        const emailResult = await sendTransactionalEmail({
          to: profile.email,
          subject: `INFOVERSE — ${title}`,
          html: `<p>Hello ${profile.full_name ?? "Customer"},</p><p>${message}</p>`,
        });
        emailSent = emailResult.sent;
      }

      if (prefs?.in_app_enabled !== false) {
        await serviceClient.from("notifications").insert({
          user_id: renewal.user_id,
          type: "RENEWAL_REMINDER",
          title,
          message,
          link_url: "/dashboard/renewals",
          email_sent: emailSent,
          metadata: { renewal_id: renewal.id, stage_days: matchedStage },
        });
      }

      await serviceClient
        .from("renewals")
        .update({
          status: diffDays < 0 ? "EXPIRED" : "REMINDER_SENT",
          last_reminder_stage: matchedStage,
          last_reminder_sent_at: new Date().toISOString(),
        })
        .eq("id", renewal.id);

      remindersDispatched++;
    }

    return jsonResponse({ ok: true, remindersDispatched });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : "Failed to run renewal reminders", 500);
  }
});
