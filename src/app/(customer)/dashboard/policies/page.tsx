import Link from "next/link";
import { Eye, FilePlus2, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/feedback";
import { DemoDataBadge, SectionHeader } from "@/components/brand/infoverse-logo";
import { getAuthenticatedProfile } from "@/lib/supabase/server";
import { formatDate, formatInr, formatInrCompact } from "@/lib/utils";

export default async function CustomerPoliciesPage() {
  const { supabase, user } = await getAuthenticatedProfile();
  if (!supabase || !user) return null;

  const { data: policies } = await supabase
    .from("user_policies")
    .select("*, policy:policy_id(name), provider:provider_id(name), category:category_id(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const list = policies ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Policy Portfolio"
        title="My Policies"
        description="View active, pending provider confirmation, expired, and cancelled insurance policies linked to your account."
        actions={
          <Button asChild size="sm">
            <Link href="/dashboard/applications/new">
              <FilePlus2 className="h-4 w-4" />
              New Application
            </Link>
          </Button>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title="No Policies Found"
          description="You do not have any policy records yet. Explore sample plans and submit an application to get started."
          action={
            <Button asChild>
              <Link href="/dashboard/explore">Explore Insurance Plans</Link>
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop Data Table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#dbe4f8] bg-white shadow-xs dark:border-slate-800 dark:bg-[#111b33]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#dbe4f8] bg-[#F5F8FF] text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/70">
                  <th className="p-4">Policy Number / ID</th>
                  <th className="p-4">Provider &amp; Plan</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Term Dates</th>
                  <th className="p-4">Premium</th>
                  <th className="p-4">Coverage</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((pol) => (
                  <tr
                    key={pol.id}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800/80"
                  >
                    <td className="p-4 font-mono text-xs">
                      <p className="font-semibold text-[#101D3A] dark:text-white">
                        {pol.policy_number}
                      </p>
                      <p className="text-[11px] text-slate-400">{pol.id.slice(0, 8)}…</p>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold">
                        {(pol.policy as { name?: string } | null)?.name ?? "Policy"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(pol.provider as { name?: string } | null)?.name}
                      </p>
                      {pol.is_demo && <DemoDataBadge label="DEMO" className="mt-1" />}
                    </td>
                    <td className="p-4 text-xs">
                      {(pol.category as { name?: string } | null)?.name ?? "Insurance"}
                    </td>
                    <td className="p-4 text-xs text-slate-600 dark:text-slate-300">
                      <p>Start: {formatDate(pol.start_date)}</p>
                      <p>Expiry: {formatDate(pol.expiry_date)}</p>
                    </td>
                    <td className="p-4 font-semibold">{formatInr(pol.premium_inr)}</td>
                    <td className="p-4 font-semibold">{formatInrCompact(pol.coverage_inr)}</td>
                    <td className="p-4">
                      <StatusBadge status={pol.status} />
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/dashboard/policies/${pol.id}`}>
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                        </Button>
                        {pol.status === "ACTIVE" && (
                          <Button asChild size="sm" variant="secondary">
                            <Link href={`/dashboard/claims/new?policyId=${pol.id}`}>Claim</Link>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {list.map((pol) => (
              <Card key={pol.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-mono text-slate-500">{pol.policy_number}</p>
                      <p className="font-bold text-base">
                        {(pol.policy as { name?: string } | null)?.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(pol.provider as { name?: string } | null)?.name}
                      </p>
                    </div>
                    <StatusBadge status={pol.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F5F8FF] p-3 text-xs dark:bg-slate-900">
                    <div>
                      <span className="text-slate-500">Premium:</span>{" "}
                      <strong>{formatInr(pol.premium_inr)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Cover:</span>{" "}
                      <strong>{formatInrCompact(pol.coverage_inr)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Start:</span> {formatDate(pol.start_date)}
                    </div>
                    <div>
                      <span className="text-slate-500">Expiry:</span> {formatDate(pol.expiry_date)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild size="sm" variant="outline" className="flex-1">
                      <Link href={`/dashboard/policies/${pol.id}`}>View Policy</Link>
                    </Button>
                    <Button asChild size="sm" className="flex-1">
                      <Link href="/dashboard/renewals">Renewals</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
