"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileArchive, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { SignedDownloadButton } from "@/components/dashboard/signed-download-button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { validateUploadFile } from "@/lib/validation/schemas";
import { formatDateTime, humanizeEnum, sanitizeFileName } from "@/lib/utils";
import type { DocumentType } from "@/types/database";

interface DocumentRecord {
  id: string;
  document_type: DocumentType;
  bucket_name: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  user_policy_id: string | null;
  claim_id: string | null;
  created_at: string;
}

export function DocumentVaultClient({
  userId,
  initialDocs,
  policies,
  applications = [],
  claims,
}: {
  userId: string;
  initialDocs: DocumentRecord[];
  policies: Array<{ id: string; policy_number: string; infoverse_policy_id?: string | null }>;
  applications?: Array<{ id: string; application_number: string; status: string }>;
  claims: Array<{ id: string; claim_number: string; status?: string }>;
}) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [docType, setDocType] = React.useState<DocumentType>("IDENTITY_VERIFICATION");
  const [policyId, setPolicyId] = React.useState("");
  const [claimId, setClaimId] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialDocs.filter((d) => {
      if (typeFilter !== "all" && d.document_type !== typeFilter) return false;
      if (q && !d.file_name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [initialDocs, search, typeFilter]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      toast.error("Choose a PDF or image file to upload.");
      return;
    }
    const validation = validateUploadFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    const bucketMap: Record<DocumentType, string> = {
      IDENTITY_VERIFICATION: "identity-documents",
      CLAIM_DOCUMENT: "claim-documents",
      POLICY_DOCUMENT: "documents",
      PAYMENT_RECEIPT: "documents",
      RENEWAL_CERTIFICATE: "documents",
      SUPPORT_ATTACHMENT: "documents",
      OTHER: "documents",
    };

    let targetBucket = bucketMap[docType] || "documents";
    const storagePath = `${userId}/vault/${Date.now()}-${sanitizeFileName(file.name)}`;

    setUploading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      let { error: uploadErr } = await supabase.storage
        .from(targetBucket)
        .upload(storagePath, file, { contentType: file.type, upsert: false });

      if (uploadErr && uploadErr.message.toLowerCase().includes("bucket not found") && targetBucket !== "documents") {
        targetBucket = "documents";
        const fallback = await supabase.storage
          .from(targetBucket)
          .upload(storagePath, file, { contentType: file.type, upsert: false });
        uploadErr = fallback.error;
      }

      if (uploadErr) {
        if (uploadErr.message.toLowerCase().includes("bucket not found")) {
          throw new Error(
            "Storage bucket not initialized in Supabase. Run the storage bucket SQL from 202612020002_complete_platform_upgrade.sql in Supabase SQL Editor."
          );
        }
        throw new Error(uploadErr.message);
      }

      const { error: metaErr } = await supabase.from("documents").insert({
        user_id: userId,
        user_policy_id: policyId || null,
        claim_id: claimId || null,
        document_type: docType,
        bucket_name: targetBucket,
        storage_path: storagePath,
        file_name: file.name,
        mime_type: file.type,
        file_size_bytes: file.size,
        uploaded_by: userId,
      });

      if (metaErr) throw new Error(metaErr.message);

      toast.success("Document uploaded securely to private Supabase Storage.");
      setFile(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(doc: DocumentRecord) {
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.storage.from(doc.bucket_name).remove([doc.storage_path]);
      const { error } = await supabase.from("documents").delete().eq("id", doc.id);
      if (error) throw new Error(error.message);
      toast.success("Document deleted.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot delete this document.");
    }
  }

  return (
    <div className="space-y-8">
      {/* Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Upload className="h-4 w-4 text-[#9E0B22]" />
            Upload Private Insurance Document
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end">
            <div>
              <Label>Document Category</Label>
              <SelectNative
                className="mt-1.5"
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocumentType)}
              >
                <option value="IDENTITY_VERIFICATION">Identity Verification (KYC)</option>
                <option value="POLICY_DOCUMENT">Policy Document</option>
                <option value="PAYMENT_RECEIPT">UPI Payment Receipt</option>
                <option value="CLAIM_DOCUMENT">Claim Supporting Document</option>
                <option value="RENEWAL_CERTIFICATE">Renewal Certificate</option>
                <option value="SUPPORT_ATTACHMENT">Support Attachment</option>
                <option value="OTHER">Other Insurance File</option>
              </SelectNative>
            </div>
            <div>
              <Label>Associate Policy / Application (Optional)</Label>
              <SelectNative
                className="mt-1.5"
                value={policyId}
                onChange={(e) => setPolicyId(e.target.value)}
              >
                <option value="">
                  {policies.length === 0 && applications.length === 0
                    ? "None (No policies or applications yet)"
                    : "None — General Personal Document"}
                </option>
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>
                    Policy: {p.infoverse_policy_id || p.policy_number}
                  </option>
                ))}
                {applications.map((a) => (
                  <option key={a.id} value="" disabled>
                    App: {a.application_number} ({a.status})
                  </option>
                ))}
              </SelectNative>
            </div>
            <div>
              <Label>Associate Claim (Optional)</Label>
              <SelectNative
                className="mt-1.5"
                value={claimId}
                onChange={(e) => setClaimId(e.target.value)}
              >
                <option value="">
                  {claims.length === 0 ? "None (No claims filed yet)" : "None — Not tied to a claim"}
                </option>
                {claims.map((c) => (
                  <option key={c.id} value={c.id}>
                    Claim: {c.claim_number}
                  </option>
                ))}
              </SelectNative>
            </div>
            <div>
              <Label>File (PDF/JPG/PNG/WebP ≤10MB)</Label>
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="mt-1.5 h-auto py-2"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit" disabled={uploading}>
                <Upload className="h-4 w-4" />
                {uploading ? "Uploading Privately..." : "Upload to Private Vault"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search uploaded filename..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <SelectNative
          className="sm:w-64"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Document Types</option>
          <option value="POLICY_DOCUMENT">Policy Document</option>
          <option value="PAYMENT_RECEIPT">Payment Receipt</option>
          <option value="CLAIM_DOCUMENT">Claim Document</option>
          <option value="IDENTITY_VERIFICATION">Identity Verification</option>
          <option value="RENEWAL_CERTIFICATE">Renewal Certificate</option>
          <option value="OTHER">Other</option>
        </SelectNative>
      </div>

      {/* Document List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileArchive className="h-6 w-6" />}
          title="No Documents Match Filter"
          description="Upload KYC, policy schedules, receipts, or claim records into your private Supabase Storage vault."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((doc) => {
            const canDelete = [
              "IDENTITY_VERIFICATION",
              "OTHER",
              "SUPPORT_ATTACHMENT",
              "CLAIM_DOCUMENT",
            ].includes(doc.document_type);

            return (
              <Card key={doc.id}>
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <Badge variant="outline">{humanizeEnum(doc.document_type)}</Badge>
                    <p className="font-semibold text-sm truncate">{doc.file_name}</p>
                    <p className="text-xs text-slate-500">
                      {Math.round(doc.file_size_bytes / 1024)} KB • {formatDateTime(doc.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <SignedDownloadButton documentId={doc.id} />
                    {canDelete && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Delete document"
                        onClick={() => handleDelete(doc)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
