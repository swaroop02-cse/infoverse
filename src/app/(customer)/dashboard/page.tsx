import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Clock,
  CreditCard,
  FilePlus2,
  RefreshCw,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { daysUntil, formatDate, formatInr, formatInrCompact } from "@/lib/utils";

export default async function CustomerDashboardOverviewPage() {
  const { supabase, user, profile } = await getAuthenticatedProfile();
  if (!supabase || !user || !profile) return null;

  const [
    { data: policies },
    { data: applications },
    { data: claims },
    { data: payments },
    { data: renewals },
    { data: notifications },
    { data: shortlists },
  ] = await Promise.all([
    supabase
      .from("user_policies")
      .select("*, policy:policy_id(name), provider:provider_id(name), category:category_id(name)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("policy_applications")
      .select("*, policy:policy_id(name)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("claims")
      .select("id, claim_number, status, claim_type, submitted_at")
      .eq("user_id", user.id)
      .order("submitted_at", { ascending: false }),
    supabase
      .from("payments")
      .select("id, amount_inr, status")
      .eq("user_id", user.id),
    supabase
      .from("renewals")
      .select("id, renewal_number, due_date, status, renewal_premium_inr")
      .eq("user_id", user.id)
      .order("due_date", { ascending: true }),
    supabase
      .from("notifications")
      .select("id, title, message, created_at, is_read")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(4),
    supabase
      .from("saved_shortlists")
      .select("id, policy:policy_id(id, name, annual_premium_inr, sum_insured_inr)")
      .eq("user_id", user.id),
  ]);

  const policyList = policies ?? [];
  const appList = applications ?? [];
  const claimList = claims ?? [];
  const paymentList = payments ?? [];
  const renewalList = renewals ?? [];

  const totalPolicies = policyList.length;
  const activePolicies = policyList.filter((p) => p.status === "ACTIVE").length;
  const expiredPolicies = policyList.filter((p) => p.status === "EXPIRED").length;
  const pendingApplications = appList.filter(
    (a) => !["ISSUED", "REJECTED", "CANCELLED"].includes(a.status)
  ).length;
  const pendingClaims = claimList.filter(
    (c) => !["APPROVED", "REJECTED", "SETTLED"].includes(c.status)
  ).length;
  const upcomingRenewals = renewalList.filter((r) =>
    ["UPCOMING", "REMINDER_SENT", "REQUESTED", "PAYMENT_PENDING"].includes(r.status)
  ).length;
  const totalPremiumPaid = paymentList
    .filter((p) => ["VERIFIED", "SUCCESSFUL"].includes(p.status))
    .reduce((sum, p) => sum + Number(p.amount_inr || 0), 0);

  const stats = [
    { label: "Total Policies", value: String(totalPolicies), icon: ShieldCheck, color: "text-[#1746A2]" },
    { label: "Active Policies", value: String(activePolicies), icon: ShieldCheck, color: "text-[#16A36A]" },
    { label: "Pending Applications", value: String(pendingApplications), icon: FilePlus2, color: "text-[#6D5DFB]" },
    { label: "Expired Policies", value: String(expiredPolicies), icon: ShieldX, color: "text-[#DC2626]" },
    { label: "Pending Claims", value: String(pendingClaims), icon: Clock, color: "text-[#F59E0B]" },
    { label: "Upcoming Renewals", value: String(upcomingRenewals), icon: RefreshCw, color: "text-[#2563EB]" },
    { label: "Total Premium Paid", value: formatInr(totalPremiumPaid), icon: CreditCard, color: "text-[#16A36A]" },
  ];

  const nextExpiring = policyList
    .filter((p) => p.status === "ACTIVE" && p.expiry_date)
    .sort((a, b) => String(a.expiry_date).localeCompare(String(b.expiry_date)))[0];
  const nextExpiryDays = nextExpiring ? daysUntil(nextExpiring.expiry_date) : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="rounded-full bg-[#EAF0FF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#1746A2] dark:bg-blue-950/60 dark:text-blue-300">
              Customer ID: {profile.customer_id || "Pending Assignment"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#101D3A] dark:text-white">
            Welcome back, {profile.full_name}!
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Overview of your policies, applications, upcoming renewals, and claims synced from Supabase.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/explore">Explore Plans</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/dashboard/applications/new">
              Apply for Policy
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardDescription className="text-xs font-medium">{s.label}</CardDescription>
                <Icon className={`h-4 w-4 ${s.color}`} />
              </CardHeader>
              <CardContent>
                <p className="text-xl sm:text-2xl font-bold text-[#101D3A] dark:text-white">
                  {s.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Expiry Countdown Banner */}
      {nextExpiring && nextExpiryDays !== null && nextExpiryDays <= 45 && (
        <Card className="border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                Renewal Countdown: {nextExpiryDays >= 0 ? `${nextExpiryDays} day(s) remaining` : "Policy Expired"}
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                Policy <strong>{nextExpiring.policy_number}</strong> expires on{" "}
                {formatDate(nextExpiring.expiry_date)}.
              </p>
            </div>
            <Button asChild size="sm" variant="secondary">
              <Link href="/dashboard/renewals">Manage Renewal</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Policies */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Policies</CardTitle>
              <CardDescription>Active and pending insurer-confirmed policies</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/policies">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {policyList.length === 0 ? (
              <EmptyState
                title="No Policies Recorded Yet"
                description="Explore plans and submit an application to manage your coverage here."
                action={
                  <Button asChild size="sm">
                    <Link href="/dashboard/applications/new">Start Application</Link>
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {policyList.slice(0, 4).map((pol) => (
                  <Link
                    key={pol.id}
                    href={`/dashboard/policies/${pol.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dbe4f8] p-3.5 hover:bg-[#F5F8FF] dark:border-slate-800 dark:hover:bg-slate-900/60"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#101D3A] dark:text-white">
                        {(pol.policy as { name?: string } | null)?.name ?? "Insurance Policy"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {pol.policy_number} • Cover {formatInrCompact(pol.coverage_inr)}
                      </p>
                    </div>
                    <StatusBadge status={pol.status} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notifications & Shortlist */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#6D5DFB]" />
                Latest Notifications
              </CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/notifications">All</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {(notifications ?? []).length === 0 ? (
                <p className="text-xs text-slate-500">No notifications yet.</p>
              ) : (
                (notifications ?? []).map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-[#dbe4f8] p-3 text-xs dark:border-slate-800"
                  >
                    <p className="font-semibold text-[#101D3A] dark:text-white">{n.title}</p>
                    <p className="text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Shortlisted Plans</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/compare">Compare</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {(shortlists ?? []).length === 0 ? (
                <p className="text-xs text-slate-500">
                  Bookmark any plan in Compare Policies to shortlist it here.
                </p>
              ) : (
                (shortlists ?? []).map((item) => {
                  const raw = Array.isArray(item.policy) ? item.policy[0] : item.policy;
                  const pol = raw as { id: string; name: string; annual_premium_inr: number } | null;
                  if (!pol) return null;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg bg-[#F5F8FF] px-3 py-2 text-xs dark:bg-slate-900"
                    >
                      <span className="font-semibold">{pol.name}</span>
                      <span>{formatInr(pol.annual_premium_inr)}/yr</span>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
