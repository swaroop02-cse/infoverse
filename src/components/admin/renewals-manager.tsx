"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { BellRing } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { invokeEdgeFunction } from "@/lib/supabase/functions";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { formatDate, formatInr } from "@/lib/utils";
import type { UserRole } from "@/types/database";

interface AdminRenewalRow {
  id: string;
  renewal_number: string;
  due_date: string;
  renewal_premium_inr: number;
  status: string;
  last_reminder_stage: number | null;
  customer: { full_name?: string; email?: string } | null;
  user_policy: { id?: string; policy_number?: string } | null;
}

export function RenewalsManager({
  actorId,
  actorRole,
  renewals,
}: {
  actorId: string;
  actorRole: UserRole;
  renewals: AdminRenewalRow[];
}) {
  const router = useRouter();
  const [runningCron, setRunningCron] = React.useState(false);

  async function triggerReminders() {
    setRunningCron(true);
    try {
      const { data, error } = await invokeEdgeFunction<{ remindersDispatched?: number }>(
        "renewal-reminders",
        {}
      );
      if (error) throw new Error(error);
      toast.success(`Reminder worker executed. Dispatched ${data?.remindersDispatched ?? 0} reminder(s).`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not invoke renewal-reminders Edge Function.");
    } finally {
      setRunningCron(false);
    }
  }

  async function confirmRenewal(r: AdminRenewalRow) {
    if (actorRole !== "ADMIN") return;
    const ref = window.prompt("Enter verified insurer renewal confirmation reference:");
    if (!ref || ref.trim().length < 4) return;
    const supabase = createBrowserSupabaseClient();
    const start = new Date();
    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + 1);

    const { error } = await supabase
      .from("renewals")
      .update({
        status: "COMPLETED",
        insurer_confirmation_ref: ref.trim(),
        renewed_start_date: start.toISOString().slice(0, 10),
        renewed_expiry_date: expiry.toISOString().slice(0, 10),
      })
      .eq("id", r.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    if (r.user_policy?.id) {
      await supabase
        .from("user_policies")
        .update({
          status: "ACTIVE",
          start_date: start.toISOString().slice(0, 10),
          expiry_date: expiry.toISOString().slice(0, 10),
          insurer_confirmation_ref: ref.trim(),
        })
        .eq("id", r.user_policy.id);
    }

    await recordAdminAuditLog({
      actorId,
      actorRole,
      action: "RENEWAL_COMPLETED",
      entityType: "renewals",
      entityId: r.id,
      newState: { status: "COMPLETED", insurer_confirmation_ref: ref.trim() },
    });
    toast.success("Renewal confirmed & policy dates updated.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {actorRole === "ADMIN" && (
        <div className="flex justify-end">
          <Button variant="secondary" onClick={triggerReminders} disabled={runningCron}>
            <BellRing className="h-4 w-4" />
            {runningCron ? "Running Scheduler..." : "Run Renewal Reminders Now"}
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {renewals.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold">{r.renewal_number}</span>
                  <StatusBadge status={r.status} />
                </div>
                <p className="font-semibold text-sm mt-1">
                  {r.customer?.full_name} • Policy {r.user_policy?.policy_number}
                </p>
                <p className="text-xs text-slate-500">
                  Due {formatDate(r.due_date)} • {formatInr(r.renewal_premium_inr)} • Last Reminder Stage:{" "}
                  {r.last_reminder_stage !== null ? `${r.last_reminder_stage}d` : "None"}
                </p>
              </div>
              {actorRole === "ADMIN" && r.status !== "COMPLETED" && (
                <Button size="sm" onClick={() => confirmRenewal(r)}>
                  Record Insurer Renewal
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
