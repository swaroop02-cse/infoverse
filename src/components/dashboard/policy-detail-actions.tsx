"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, FileEdit, Printer, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, SelectNative, Textarea } from "@/components/ui/form-controls";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function PolicyDetailActions({
  policyId,
  policyNumber,
  cancellationRequested,
  status,
}: {
  policyId: string;
  policyNumber: string;
  cancellationRequested: boolean;
  status: string;
}) {
  const router = useRouter();
  const [reason, setReason] = React.useState("");
  const [showCancelForm, setShowCancelForm] = React.useState(false);
  const [showServiceForm, setShowServiceForm] = React.useState(false);
  const [serviceType, setServiceType] = React.useState<
    "NOMINEE_UPDATE" | "PERSONAL_DETAILS" | "POLICY_CORRECTION"
  >("NOMINEE_UPDATE");
  const [serviceDetails, setServiceDetails] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleServiceRequest(e: React.FormEvent) {
    e.preventDefault();
    if (serviceDetails.trim().length < 8) {
      toast.error("Provide complete details for the authorized update request.");
      return;
    }
    setSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in again.");
      const { error } = await supabase.from("policy_service_requests").insert({
        user_id: user.id,
        user_policy_id: policyId,
        request_type: serviceType,
        details: serviceDetails.trim(),
        status: "SUBMITTED",
      });
      if (error) throw error;
      toast.success("Authorized policy update request submitted.");
      setShowServiceForm(false);
      setServiceDetails("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit service request.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRequestCancellation(e: React.FormEvent) {
    e.preventDefault();
    if (reason.trim().length < 5) {
      toast.error("Provide a brief reason for requesting cancellation.");
      return;
    }
    setSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase
        .from("user_policies")
        .update({
          cancellation_requested: true,
          cancellation_reason: reason.trim(),
        })
        .eq("id", policyId);

      if (error) throw error;
      toast.success("Cancellation request recorded for review.");
      setShowCancelForm(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit cancellation request.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDownloadSummary() {
    window.print();
  }

  return (
    <div className="space-y-4 no-print">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={handleDownloadSummary}>
          <Printer className="h-4 w-4" />
          Print / Save Policy Summary
        </Button>
        <Button asChild variant="outline" size="sm">
          <a href="/dashboard/documents">
            <Download className="h-4 w-4" />
            Policy Documents Vault
          </a>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowServiceForm((v) => !v)}
        >
          <FileEdit className="h-4 w-4" />
          Request Nominee / Detail Update
        </Button>
        {!cancellationRequested && !["CANCELLED", "EXPIRED"].includes(status) && (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setShowCancelForm((v) => !v)}
          >
            <XCircle className="h-4 w-4" />
            Request Cancellation
          </Button>
        )}
      </div>

      {showServiceForm && (
        <form
          onSubmit={handleServiceRequest}
          className="rounded-xl border border-[#dbe4f8] bg-[#F5F8FF] p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900"
        >
          <Label htmlFor="svc-type">Authorized Policy Service Request ({policyNumber})</Label>
          <SelectNative
            id="svc-type"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value as never)}
          >
            <option value="NOMINEE_UPDATE">Nominee Update</option>
            <option value="PERSONAL_DETAILS">Personal Details Update</option>
            <option value="POLICY_CORRECTION">Policy Endorsement / Correction</option>
          </SelectNative>
          <Textarea
            rows={3}
            required
            placeholder="Describe the requested nominee or policy correction details..."
            value={serviceDetails}
            onChange={(e) => setServiceDetails(e.target.value)}
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Authorized Request"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setShowServiceForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {showCancelForm && (
        <form
          onSubmit={handleRequestCancellation}
          className="rounded-xl border border-red-200 bg-red-50/50 p-4 space-y-3 dark:border-red-900/50 dark:bg-red-950/20"
        >
          <Label htmlFor="cancel-reason">
            Cancellation Request Reason for {policyNumber}
          </Label>
          <Input
            id="cancel-reason"
            required
            placeholder="e.g. Free-look cancellation / policy replacement..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" variant="destructive" disabled={submitting}>
              {submitting ? "Submitting..." : "Confirm Request"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setShowCancelForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
