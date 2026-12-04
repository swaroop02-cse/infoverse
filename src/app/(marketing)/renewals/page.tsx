import Link from "next/link";
import { ArrowRight, BellRing, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/brand/infoverse-logo";

export const metadata = {
  title: "Policy Renewals | INFOVERSE Insurance",
  description:
    "Track upcoming insurance renewals, receive 30/15/7/0-day reminders, and pay renewal premiums securely via Direct UPI.",
};

export default function PublicRenewalsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Continuity & No-Claim Bonus"
        title="Policy Renewals Center"
        description="Avoid coverage lapses and preserve waiting-period continuity and No-Claim Bonus (NCB) with automated 30, 15, 7, and 0-day renewal alerts."
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <BellRing className="h-6 w-6 text-[#1746A2]" />
            <CardTitle className="text-base pt-2">30 / 15 / 7 / 0-Day Alerts</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300">
            Automated Supabase Edge Function reminders notify you in-app and via email before your expiry date.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <RefreshCw className="h-6 w-6 text-[#6D5DFB]" />
            <CardTitle className="text-base pt-2">Direct UPI Renewal Checkout</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300">
            Pay renewal premiums directly via Google Pay, PhonePe, Paytm, or BHIM UPI with dynamic QR and UTR tracking.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <ShieldCheck className="h-6 w-6 text-[#16A36A]" />
            <CardTitle className="text-base pt-2">Insurer-Confirmed Continuity</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600 dark:text-slate-300">
            Renewal certificates and updated expiry dates are issued once payment is verified and insurer confirmation is recorded.
          </CardContent>
        </Card>
      </div>

      <Card className="border-blue-200 bg-[#F5F8FF] dark:border-slate-800 dark:bg-[#111b33]">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#101D3A] dark:text-white">
              Ready to renew an active or expiring policy?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Sign in to view your upcoming renewals, NCB eligibility, and renewal history.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard/renewals">
                Open My Renewals
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/login?redirect=/dashboard/renewals">
                <CheckCircle2 className="h-4 w-4" />
                Customer Sign In
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
