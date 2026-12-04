"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileUp, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative, Textarea } from "@/components/ui/form-controls";
import { AlertBox } from "@/components/ui/feedback";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { invokeEdgeFunction } from "@/lib/supabase/functions";
import { claimSubmissionSchema, validateUploadFile } from "@/lib/validation/schemas";
import { sanitizeFileName } from "@/lib/utils";
import type { Profile } from "@/types/database";

interface PolicyOption {
  id: string;
  policy_number: string;
  category_id: string;
  category_slug: string;
  category_name: string;
  plan_name: string;
  is_demo: boolean;
}

interface ChecklistItem {
  id: string;
  category_id: string;
  document_name: string;
  description: string | null;
  is_required: boolean;
}

const CLAIM_TYPES_BY_CATEGORY: Record<string, string[]> = {
  health: ["Cashless Hospitalization", "Reimbursement Claim", "Daycare Procedure", "Critical Illness Lump Sum"],
  life: ["Mortality / Death Claim", "Terminal Illness Rider", "Maturity / Survival Payout"],
  car: ["Accidental Own-Damage", "Third-Party Liability", "Vehicle Theft", "Windshield / Zero-Dep"],
  bike: ["Accidental Damage", "Two-Wheeler Theft", "Personal Accident Rider"],
  travel: ["Overseas Medical Emergency", "Trip Cancellation / Delay", "Baggage Loss / Delay", "Passport Loss"],
  home: ["Fire / Explosion Damage", "Natural Disaster / Flood", "Burglary & Contents Loss"],
  business: ["Commercial Property / Fire", "Cyber Incident / Breach", "Public / Professional Liability", "Marine Cargo Loss"],
  additional: ["Personal Accident Disability", "Crop Yield Loss", "Education / Annuity Claim"],
};

export function ClaimSubmissionForm({
  policies,
  checklists,
  profile,
  initialPolicyId,
}: {
  policies: PolicyOption[];
  checklists: ChecklistItem[];
  profile: Profile;
  initialPolicyId?: string;
}) {
  const router = useRouter();
  const [userPolicyId, setUserPolicyId] = React.useState(
    initialPolicyId && policies.some((p) => p.id === initialPolicyId)
      ? initialPolicyId
      : policies[0]?.id ?? ""
  );

  const selectedPolicy = policies.find((p) => p.id === userPolicyId);
  const availableClaimTypes =
    CLAIM_TYPES_BY_CATEGORY[selectedPolicy?.category_slug ?? "health"] ??
    CLAIM_TYPES_BY_CATEGORY.health;

  const [claimType, setClaimType] = React.useState(availableClaimTypes[0]);
  const [incidentDate, setIncidentDate] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [incidentLocation, setIncidentLocation] = React.useState("");
  const [incidentDescription, setIncidentDescription] = React.useState("");
  const [requestedAmountInr, setRequestedAmountInr] = React.useState("25000");
  const [contactName, setContactName] = React.useState(profile.full_name || "");
  const [contactEmail, setContactEmail] = React.useState(profile.email || "");
  const [contactMobile, setContactMobile] = React.useState(profile.mobile || "");
  const [files, setFiles] = React.useState<File[]>([]);
  const [submitting, setSubmitting] = React.useState(false);

  const activeChecklist = checklists.filter(
    (c) => c.category_id === selectedPolicy?.category_id
  );

  function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const list = Array.from(e.target.files ?? []);
    for (const file of list) {
      const check = validateUploadFile(file);
      if (!check.valid) {
        toast.error(`${file.name}: ${check.error}`);
        return;
      }
    }
    setFiles(list);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPolicy) {
      toast.error("You must select an eligible customer policy.");
      return;
    }

    const parsed = claimSubmissionSchema.safeParse({
      userPolicyId,
      claimType,
      incidentDate,
      incidentLocation,
      incidentDescription,
      requestedAmountInr,
      contactName,
      contactEmail,
      contactMobile,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please review claim details.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const claimNumber = `CLM-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

      const { data: claim, error: claimErr } = await supabase
        .from("claims")
        .insert({
          claim_number: claimNumber,
          user_id: profile.id,
          user_policy_id: selectedPolicy.id,
          category_id: selectedPolicy.category_id,
          claim_type: parsed.data.claimType,
          incident_date: parsed.data.incidentDate,
          incident_location: parsed.data.incidentLocation || null,
          incident_description: parsed.data.incidentDescription,
          requested_amount_inr: parsed.data.requestedAmountInr,
          contact_name: parsed.data.contactName,
          contact_email: parsed.data.contactEmail,
          contact_mobile: parsed.data.contactMobile,
          status: "SUBMITTED",
          is_demo: selectedPolicy.is_demo,
        })
        .select("id, claim_number")
        .single();

      if (claimErr || !claim) {
        throw new Error(claimErr?.message ?? "Failed to submit claim.");
      }

      await supabase.from("claim_status_history").insert({
        claim_id: claim.id,
        previous_status: null,
        new_status: "SUBMITTED",
        remarks: "Claim submitted by policyholder via INFOVERSE Claims Center.",
        changed_by: profile.id,
      });

      // Upload supporting documents to private Supabase Storage bucket `claim-documents`
      for (const file of files) {
        const storagePath = `${profile.id}/claims/${claim.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
        const { error: uploadErr } = await supabase.storage
          .from("claim-documents")
          .upload(storagePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadErr) {
          toast.warning(`Failed uploading ${file.name}: ${uploadErr.message}`);
          continue;
        }

        const { data: docRow } = await supabase
          .from("documents")
          .insert({
            user_id: profile.id,
            user_policy_id: selectedPolicy.id,
            claim_id: claim.id,
            document_type: "CLAIM_DOCUMENT",
            bucket_name: "claim-documents",
            storage_path: storagePath,
            file_name: file.name,
            mime_type: file.type,
            file_size_bytes: file.size,
            uploaded_by: profile.id,
          })
          .select("id")
          .single();

        if (docRow) {
          await supabase.from("claim_documents").insert({
            claim_id: claim.id,
            document_id: docRow.id,
            checklist_label: "Customer Uploaded Claim Evidence",
          });
        }
      }

      // Invoke claims-notify Edge Function (non-blocking if Edge Function server isn't running)
      await invokeEdgeFunction("claims-notify", { claimId: claim.id }).catch(() => null);

      toast.success(`Claim ${claim.claim_number} submitted!`);
      router.push(`/dashboard/claims/${claim.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit claim.");
    } finally {
      setSubmitting(false);
    }
  }

  if (policies.length === 0) {
    return (
      <AlertBox variant="warning" title="No Eligible Policy Found">
        You need an active or awaiting-provider policy record on your account before submitting a claim.
      </AlertBox>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <Card className="lg:col-span-8">
        <CardHeader>
          <CardTitle>Submit Insurance Claim</CardTitle>
          <CardDescription>
            Claims attach directly to your verified customer policy and store uploaded files inside private Supabase Storage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="claim-policy">Select Customer Policy</Label>
                <SelectNative
                  id="claim-policy"
                  className="mt-1.5"
                  value={userPolicyId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setUserPolicyId(nextId);
                    const nextPol = policies.find((p) => p.id === nextId);
                    const nextTypes =
                      CLAIM_TYPES_BY_CATEGORY[nextPol?.category_slug ?? "health"] ??
                      CLAIM_TYPES_BY_CATEGORY.health;
                    setClaimType(nextTypes[0]);
                  }}
                >
                  {policies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.policy_number} — {p.plan_name} ({p.category_name})
                    </option>
                  ))}
                </SelectNative>
              </div>
              <div>
                <Label htmlFor="claim-type">Claim Type</Label>
                <SelectNative
                  id="claim-type"
                  className="mt-1.5"
                  value={claimType}
                  onChange={(e) => setClaimType(e.target.value)}
                >
                  {availableClaimTypes.map((ct) => (
                    <option key={ct} value={ct}>
                      {ct}
                    </option>
                  ))}
                </SelectNative>
              </div>
              <div>
                <Label htmlFor="claim-date">Incident Date</Label>
                <Input
                  id="claim-date"
                  type="date"
                  required
                  className="mt-1.5"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="claim-amount">Requested Amount (INR ₹)</Label>
                <Input
                  id="claim-amount"
                  type="number"
                  min={0}
                  required
                  className="mt-1.5"
                  value={requestedAmountInr}
                  onChange={(e) => setRequestedAmountInr(e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="claim-loc">Incident Location</Label>
              <Input
                id="claim-loc"
                className="mt-1.5"
                placeholder="City / Hospital / Highway / Premises address"
                value={incidentLocation}
                onChange={(e) => setIncidentLocation(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="claim-desc">Incident Description</Label>
              <Textarea
                id="claim-desc"
                required
                className="mt-1.5"
                placeholder="Describe what happened, dates, hospital/garage name, and key details..."
                value={incidentDescription}
                onChange={(e) => setIncidentDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Label>Contact Name</Label>
                <Input className="mt-1.5" value={contactName} onChange={(e) => setContactName(e.target.value)} required />
              </div>
              <div>
                <Label>Contact Email</Label>
                <Input type="email" className="mt-1.5" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} required />
              </div>
              <div>
                <Label>Contact Mobile</Label>
                <Input className="mt-1.5" value={contactMobile} onChange={(e) => setContactMobile(e.target.value)} required />
              </div>
            </div>

            <div>
              <Label htmlFor="claim-files" className="flex items-center gap-2">
                <FileUp className="h-4 w-4 text-[#9E0B22]" />
                Supporting Documents (PDF, JPEG, PNG, WebP — Max 10 MB each)
              </Label>
              <Input
                id="claim-files"
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="mt-1.5 h-auto py-2"
                onChange={handleFilesChange}
              />
              {files.length > 0 && (
                <p className="mt-1 text-xs text-slate-500">
                  {files.length} file(s) staged for private upload:{" "}
                  {files.map((f) => f.name).join(", ")}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? "Submitting Claim..." : "Submit Claim"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Category-specific Document Checklist */}
      <Card className="lg:col-span-4 h-fit">
        <CardHeader>
          <CardTitle className="text-base">
            Checklist: {selectedPolicy?.category_name} Claims
          </CardTitle>
          <CardDescription>
            Prepare these documents for smooth insurer verification.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {activeChecklist.length === 0 ? (
            <p className="text-xs text-slate-500">
              Upload relevant bills, ID proof, and incident reports.
            </p>
          ) : (
            activeChecklist.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2 rounded-xl bg-[#F6ECE9] p-3 text-xs dark:bg-slate-900"
              >
                <CheckCircle2 className="h-4 w-4 text-[#16A36A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    {item.document_name}{" "}
                    {!item.is_required && (
                      <span className="text-slate-400 font-normal">(If applicable)</span>
                    )}
                  </p>
                  {item.description && (
                    <p className="text-slate-500 mt-0.5">{item.description}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
