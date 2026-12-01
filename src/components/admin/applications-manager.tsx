"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, SelectNative } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { canIssueActivePolicy } from "@/lib/permissions/rbac";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { formatDate, formatInr } from "@/lib/utils";
import type { ApplicationStatus, UserRole } from "@/types/database";

interface AppRow {
  id: string;
  application_number: string;
  user_id: string;
  policy_id: string;
  provider_id: string;
  category_id: string;
  status: ApplicationStatus;
  quoted_premium_inr: number;
  sum_insured_inr: number;
  insurer_reference_number: string | null;
  reviewer_notes: string | null;
  created_at: string;
  applicant: { full_name?: string; email?: string } | null;
  policy: { name?: string; duration_months?: number } | null;
}

export function ApplicationsManager({
  actorId,
  actorRole,
  applications,
}: {
  actorId: string;
  actorRole: UserRole;
  applications: AppRow[];
}) {
  const router = useRouter();
  const [insurerRefMap, setInsurerRefMap] = React.useState<Record<string, string>>({});
  const [statusMap, setStatusMap] = React.useState<Record<string, ApplicationStatus>>({});

  async function handleUpdate(app: AppRow) {
    const nextStatus = statusMap[app.id] ?? app.status;
    const insurerRef = (insurerRefMap[app.id] ?? app.insurer_reference_number ?? "").trim();

    if (nextStatus === "ISSUED") {
      const check = canIssueActivePolicy({
        applicationStatus: app.status,
        insurerConfirmationRef: insurerRef,
        actorRole,
      });
      if (!check.allowed) {
        toast.error(check.reason ?? "Cannot issue policy.");
        return;
      }
    }

    try {
      const supabase = createBrowserSupabaseClient();
      const nowIso = new Date().toISOString();

      const { error } = await supabase
        .from("policy_applications")
        .update({
          status: nextStatus,
          insurer_reference_number: insurerRef || null,
          reviewed_at: nowIso,
          issued_at: nextStatus === "ISSUED" ? nowIso : app.status === "ISSUED" ? nowIso : null,
        })
        .eq("id", app.id);

      if (error) throw error;

      // Only activate user_policy when verified insurer confirmation ref is recorded on ISSUED
      if (nextStatus === "ISSUED" && insurerRef) {
        const startDate = new Date();
        const expiryDate = new Date();
        expiryDate.setMonth(expiryDate.getMonth() + (app.policy?.duration_months ?? 12));

        const { data: existingPolicy } = await supabase
          .from("user_policies")
          .select("id")
          .eq("application_id", app.id)
          .maybeSingle();

        if (existingPolicy) {
          await supabase
            .from("user_policies")
            .update({
              status: "ACTIVE",
              start_date: startDate.toISOString().slice(0, 10),
              expiry_date: expiryDate.toISOString().slice(0, 10),
              insurer_confirmation_ref: insurerRef,
            })
            .eq("id", existingPolicy.id);
        } else {
          await supabase.from("user_policies").insert({
            user_id: app.user_id,
            application_id: app.id,
            policy_id: app.policy_id,
            provider_id: app.provider_id,
            category_id: app.category_id,
            policy_number: `INFV-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
            status: "ACTIVE",
            start_date: startDate.toISOString().slice(0, 10),
            expiry_date: expiryDate.toISOString().slice(0, 10),
            premium_inr: app.quoted_premium_inr,
            coverage_inr: app.sum_insured_inr,
            insurer_confirmation_ref: insurerRef,
            is_demo: true,
          });
        }
      }

      await recordAdminAuditLog({
        actorId,
        actorRole,
        action: "APPLICATION_STATUS_UPDATED",
        entityType: "policy_applications",
        entityId: app.id,
        previousState: { status: app.status },
        newState: { status: nextStatus, insurer_reference_number: insurerRef },
      });

      toast.success(`Application ${app.application_number} updated to ${nextStatus}.`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  }

  return (
    <div className="space-y-4">
      {applications.map((app) => (
        <Card key={app.id}>
          <CardContent className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold">{app.application_number}</span>
                  <StatusBadge status={app.status} />
                </div>
                <p className="font-bold text-base mt-1">{app.policy?.name}</p>
                <p className="text-xs text-slate-500">
                  Applicant: {app.applicant?.full_name} ({app.applicant?.email}) • Premium{" "}
                  {formatInr(app.quoted_premium_inr)} • {formatDate(app.created_at)}
                </p>
              </div>
            </div>

            {actorRole === "ADMIN" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2 border-t dark:border-slate-800 items-center">
                <SelectNative
                  value={statusMap[app.id] ?? app.status}
                  onChange={(e) =>
                    setStatusMap((prev) => ({ ...prev, [app.id]: e.target.value as ApplicationStatus }))
                  }
                >
                  <option value="SUBMITTED">Submitted</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="ADDITIONAL_INFO_REQUIRED">Additional Info Required</option>
                  <option value="AWAITING_INSURER">Awaiting Insurer</option>
                  <option value="ISSUED">Issued (Activates Policy)</option>
                  <option value="REJECTED">Rejected</option>
                </SelectNative>
                <Input
                  placeholder="Verified Insurer Confirmation Ref"
                  value={insurerRefMap[app.id] ?? app.insurer_reference_number ?? ""}
                  onChange={(e) =>
                    setInsurerRefMap((prev) => ({ ...prev, [app.id]: e.target.value }))
                  }
                />
                <Button size="sm" onClick={() => handleUpdate(app)}>
                  Save Status &amp; Reference
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
