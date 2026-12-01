"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, Printer, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form-controls";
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
  const [submitting, setSubmitting] = React.useState(false);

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
