import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Lock, ShieldCheck, Scale } from "lucide-react";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertBox } from "@/components/ui/feedback";

export const metadata: Metadata = {
  title: "About INFOVERSE",
  description: "Learn about INFOVERSE, our transparent InsurTech platform architecture, and regulatory clarity.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <SectionHeader
        eyebrow="About INFOVERSE"
        title="Your Protection, Your Future."
        description="INFOVERSE is built to bring radical clarity, structured policy comparison, and private lifecycle document management to Indian insurance policyholders."
      />

      <AlertBox variant="info" title="Regulatory Clarity & Platform Scope">
        INFOVERSE is an independent digital policy management and comparison software platform. INFOVERSE does not represent itself as an insurer, corporate agent, web aggregator, or IRDAI-licensed intermediary unless and until explicit regulatory authorizations are active and published.
      </AlertBox>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <Scale className="h-6 w-6 text-[#1746A2] mb-2" />
            <CardTitle className="text-lg">Unbiased Policy Literacy</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Every product page highlights waiting periods, deductibles, co-payments, sub-limits, and exclusions upfront—so buyers never face hidden surprises during claims.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Lock className="h-6 w-6 text-[#6D5DFB] mb-2" />
            <CardTitle className="text-lg">DPDP-Aligned Private Vault</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Backed by Supabase PostgreSQL Row Level Security and private Storage buckets, customer documents remain strictly confidential and accessible only via short-lived signed URLs.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <ShieldCheck className="h-6 w-6 text-[#16A36A] mb-2" />
            <CardTitle className="text-lg">End-to-End Lifecycle Tracking</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            From application tracking and payment verification to renewal reminders (30/15/7/0 days) and claims checklists, policyholders stay organized in one dashboard.
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Core Platform Commitments</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm text-slate-700 dark:text-slate-300">
          {[
            "Clearly label all demo providers, plans, and estimates.",
            "Never substitute sample calculations as guaranteed insurer quotes.",
            "Never activate a policy on payment alone without verified insurer issuance.",
            "Separate internal platform claim tracking from final insurer claim decisions.",
          ].map((item) => (
            <div key={item} className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#16A36A] shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/insurance">Explore All 50 Insurance Products</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/contact">Contact INFOVERSE Support</Link>
        </Button>
      </div>
    </div>
  );
}
