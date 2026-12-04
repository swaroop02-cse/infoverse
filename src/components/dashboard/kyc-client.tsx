"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { StatusBadge } from "@/components/ui/badge";
import { AlertBox } from "@/components/ui/feedback";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import type { KycSubmission } from "@/types/database";

export function KycClient({
  userId,
  submissions,
}: {
  userId: string;
  submissions: KycSubmission[];
}) {
  const router = useRouter();
  const [pan, setPan] = React.useState("");
  const [aadhaarLast4, setAadhaarLast4] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanPan = pan.trim().toUpperCase();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
      toast.error("Enter a valid 10-character PAN (e.g. ABCDE1234F).");
      return;
    }
    if (aadhaarLast4 && !/^\d{4}$/.test(aadhaarLast4.trim())) {
      toast.error("Enter only the last 4 digits of Aadhaar.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      let docId: string | null = null;

      if (file) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${userId}/kyc/${Date.now()}-${safeName}`;
        let targetBucket = "identity-documents";
        let { error: upErr } = await supabase.storage
          .from(targetBucket)
          .upload(path, file, { contentType: file.type, upsert: false });

        if (upErr && upErr.message.toLowerCase().includes("bucket not found")) {
          targetBucket = "documents";
          const fallback = await supabase.storage
            .from(targetBucket)
            .upload(path, file, { contentType: file.type, upsert: false });
          upErr = fallback.error;
        }

        if (upErr) {
          if (upErr.message.toLowerCase().includes("bucket not found")) {
            throw new Error(
              "Storage bucket not initialized in Supabase. Run the storage bucket SQL from 202612020002_complete_platform_upgrade.sql in Supabase SQL Editor."
            );
          }
          throw new Error(upErr.message);
        }

        const { data: docRow, error: docErr } = await supabase
          .from("documents")
          .insert({
            user_id: userId,
            document_type: "IDENTITY_VERIFICATION",
            bucket_name: targetBucket,
            file_name: file.name,
            storage_path: path,
            mime_type: file.type || "application/octet-stream",
            file_size_bytes: file.size,
            uploaded_by: userId,
          })
          .select("id")
          .single();
        if (docErr) throw new Error(docErr.message);
        docId = docRow?.id ?? null;
      }

      const maskedPan = `${cleanPan.slice(0, 2)}XXXXX${cleanPan.slice(-3)}`;
      const { error } = await supabase.from("kyc_submissions").insert({
        user_id: userId,
        pan_masked: maskedPan,
        aadhaar_last4: aadhaarLast4.trim() || null,
        document_id: docId,
        status: "PENDING",
      });
      if (error) throw new Error(error.message);

      toast.success("KYC details submitted for review.");
      setPan("");
      setAadhaarLast4("");
      setFile(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit KYC.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <AlertBox variant="info" title="Data Minimization & Privacy">
        INFOVERSE masks your PAN automatically (e.g. ABXXXXX34F) and stores only the last 4 digits of Aadhaar alongside encrypted private storage documents.
      </AlertBox>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Submit KYC Verification</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="kyc-pan">PAN Number</Label>
              <Input
                id="kyc-pan"
                className="mt-1 font-mono uppercase"
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                placeholder="ABCDE1234F"
                required
              />
            </div>
            <div>
              <Label htmlFor="kyc-aadhaar">Aadhaar Last 4 Digits (Optional)</Label>
              <Input
                id="kyc-aadhaar"
                className="mt-1 font-mono"
                maxLength={4}
                value={aadhaarLast4}
                onChange={(e) => setAadhaarLast4(e.target.value)}
                placeholder="1234"
              />
            </div>
            <div>
              <Label htmlFor="kyc-file">ID Document (PDF / Image)</Label>
              <div className="mt-1 flex items-center gap-2">
                <label
                  htmlFor="kyc-file"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#EFE6E2] bg-white px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {file ? file.name : "Upload ID"}
                </label>
                <input
                  id="kyc-file"
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" disabled={submitting}>
                <FileCheck2 className="h-4 w-4" />
                {submitting ? "Submitting..." : "Submit KYC for Verification"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {submissions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">KYC Submission History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {submissions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE6E2] p-3 text-xs dark:border-slate-800"
              >
                <div>
                  <p className="font-mono font-semibold">
                    PAN: {s.pan_masked}
                    {s.aadhaar_last4 ? ` • Aadhaar: XXXX-XXXX-${s.aadhaar_last4}` : ""}
                  </p>
                  <p className="text-slate-500">{formatDateTime(s.created_at)}</p>
                  {s.reviewer_notes && <p className="text-slate-600 mt-1">{s.reviewer_notes}</p>}
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
