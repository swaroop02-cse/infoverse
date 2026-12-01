import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { AdminOverviewCharts } from "@/components/admin/admin-charts";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatInr } from "@/lib/utils";

function groupByMonth(items: Array<{ created_at: string }>) {
  const map = new Map<string, number>();
  for (const item of items) {
    const label = new Date(item.created_at).toLocaleString("en-IN", { month: "short", year: "2-digit" });
    map.set(label, (map.get(label) ?? 0) + 1);
  }
  const entries = Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  return entries.length > 0 ? entries : [{ name: "Current", count: 0 }];
}

export default async function AdminOverviewPage() {
  const { supabase } = await getAuthenticatedProfile();
  if (!supabase) return null;

  const [
    { data: profiles },
    { data: applications },
    { data: userPolicies },
    { data: payments },
    { data: claims },
    { data: renewals },
  ] = await Promise.all([
    supabase.from("profiles").select("id, role, created_at"),
    supabase.from("policy_applications").select("id, status, created_at"),
    supabase.from("user_policies").select("id, status, category:category_id(name)"),
    supabase.from("payments").select("id, status, amount_inr, created_at"),
    supabase.from("claims").select("id, status, submitted_at"),
    supabase.from("renewals").select("id, status"),
  ]);

  const customers = (profiles ?? []).filter((p) => p.role === "CUSTOMER");
  const appList = applications ?? [];
  const policyList = userPolicies ?? [];
  const paymentList = payments ?? [];
  const claimList = claims ?? [];
  const renewalList = renewals ?? [];

  const successfulPaymentsTotal = paymentList
    .filter((p) => p.status === "SUCCESSFUL")
    .reduce((sum, p) => sum + Number(p.amount_inr || 0), 0);

  const kpis = [
    { label: "Total Customers", value: customers.length },
    { label: "Total Applications", value: appList.length },
    { label: "Active Policies", value: policyList.filter((p) => p.status === "ACTIVE").length },
    { label: "Total Transactions", value: paymentList.length },
    { label: "Successful Payments", value: formatInr(successfulPaymentsTotal) },
    { label: "Pending Claims", value: claimList.filter((c) => !["APPROVED", "REJECTED", "SETTLED"].includes(c.status)).length },
    { label: "Upcoming Renewals", value: renewalList.filter((r) => ["UPCOMING", "REMINDER_SENT"].includes(r.status)).length },
  ];

  const catCounts = new Map<string, number>();
  for (const p of policyList) {
    const name = (p.category as { name?: string } | null)?.name ?? "Other";
    catCounts.set(name, (catCounts.get(name) ?? 0) + 1);
  }
  const policiesByCategory =
    catCounts.size > 0
      ? Array.from(catCounts.entries()).map(([name, count]) => ({ name, count }))
      : [{ name: "No Policies Yet", count: 0 }];

  const claimCounts = new Map<string, number>();
  for (const c of claimList) {
    claimCounts.set(c.status, (claimCounts.get(c.status) ?? 0) + 1);
  }
  const claimsByStatus =
    claimCounts.size > 0
      ? Array.from(claimCounts.entries()).map(([name, count]) => ({ name, count }))
      : [{ name: "NONE", count: 0 }];

  const payMap = new Map<string, number>();
  for (const p of paymentList.filter((x) => x.status === "SUCCESSFUL")) {
    const label = new Date(p.created_at).toLocaleString("en-IN", { month: "short", year: "2-digit" });
    payMap.set(label, (payMap.get(label) ?? 0) + Number(p.amount_inr || 0));
  }
  const paymentTrends =
    payMap.size > 0
      ? Array.from(payMap.entries()).map(([name, amount]) => ({ name, amount }))
      : [{ name: "Current", amount: 0 }];

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Operations & Business Analytics"
        title="Administrator Overview"
        description="Real-time metrics and interactive Recharts visualizations powered by Supabase PostgreSQL."
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium">{k.label}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xl sm:text-2xl font-bold text-[#101D3A] dark:text-white">
                {k.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <AdminOverviewCharts
        applicationsByMonth={groupByMonth(appList)}
        policiesByCategory={policiesByCategory}
        paymentTrends={paymentTrends}
        claimsByStatus={claimsByStatus}
        customerTrends={groupByMonth(customers)}
      />
    </div>
  );
}
