import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, FileCheck2, ShieldAlert } from "lucide-react";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertBox } from "@/components/ui/feedback";
import { CATEGORY_DEFINITIONS } from "@/data/categories";

export const metadata: Metadata = {
  title: "Claims Center & Document Checklists",
  description:
    "Review category-specific claim document checklists, status workflow timelines, and submit or track your insurance claim securely.",
};

const CLAIM_WORKFLOW_STAGES = [
  "Submitted",
  "Under Review",
  "Documents Required",
  "Additional Information Required",
  "Forwarded to Insurer",
  "Approved",
  "Rejected",
  "Settled",
];

export default function PublicClaimsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <SectionHeader
        eyebrow="INFOVERSE Claims Center"
        title="Transparent Claim Tracking & Document Checklists"
        description="Prepare complete documentation for Health, Motor, Travel, Home, Business, and Life claims and monitor every status update in real time."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/dashboard/claims/new">
                Submit a Claim
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/claims">Track My Claims</Link>
            </Button>
          </div>
        }
      />

      <AlertBox variant="warning" title="Insurer Authority Disclosure">
        INFOVERSE facilitates claim preparation, secure private document submission, and platform workflow tracking.{" "}
        <strong>Final claim adjudication, approval, rejection, and settlement payouts are made solely by the relevant insurance provider.</strong>
      </AlertBox>

      {/* Claim Tracking Stages */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ClipboardList className="h-5 w-5 text-[#2563EB]" />
            Timestamped Claim Status Lifecycle
          </CardTitle>
          <CardDescription>
            Platform workflow stages remain clearly distinguished from formal insurer decisions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {CLAIM_WORKFLOW_STAGES.map((stage, i) => (
              <div
                key={stage}
                className="inline-flex items-center gap-2 rounded-xl border border-[#dbe4f8] bg-[#F5F8FF] px-3 py-2 text-xs font-semibold text-[#101D3A] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1746A2] text-[10px] text-white">
                  {i + 1}
                </span>
                {stage}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Category-specific Document Checklists */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="Category-Specific Checklists"
          title="Required & Supporting Documents by Insurance Category"
          description="Keep digital scans (PDF, JPEG, PNG, WebP up to 10 MB) ready before submitting a claim."
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {CATEGORY_DEFINITIONS.map((cat) => (
            <Card key={cat.slug}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4 text-[#2563EB]" />
                    {cat.name} Claims
                  </CardTitle>
                  <Badge variant="outline">{cat.documentChecklist.length} items</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {cat.documentChecklist.map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-start justify-between gap-2 rounded-lg bg-[#F5F8FF] px-3 py-2 text-xs dark:bg-slate-900"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-[#101D3A] dark:text-white">
                          {doc.name}
                        </p>
                        <p className="text-slate-500">{doc.description}</p>
                      </div>
                    </div>
                    <Badge variant={doc.required ? "default" : "secondary"}>
                      {doc.required ? "Standard" : "Optional"}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Card className="border-red-200 bg-red-50/40 dark:border-red-900/50 dark:bg-red-950/20">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 text-red-800 dark:text-red-300">
            <ShieldAlert className="h-5 w-5" />
            Private Document Security Guarantee
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-700 dark:text-slate-300">
          Uploaded claim documents are stored inside private Supabase Storage buckets protected by strict Row Level Security and never exposed via public URLs. Authenticated customers can submit and track claims from{" "}
          <Link href="/dashboard/claims" className="font-semibold text-[#1746A2] underline dark:text-blue-400">
            My Claims
          </Link>.
        </CardContent>
      </Card>
    </div>
  );
}
