"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Download,
  GitCompareArrows,
  Printer,
  Save,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";
import { AlertBox } from "@/components/ui/feedback";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { useCompare } from "@/components/providers/app-providers";
import {
  buildComparisonSummary,
  fieldOrNotAvailable,
  validateComparablePolicies,
} from "@/lib/comparison/engine";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn, formatInr, formatInrCompact } from "@/lib/utils";
import type { InsurancePolicy } from "@/types/database";

export function CompareWorkbench({
  initialPolicies,
  initialCategory = "all",
  initialQuery = "",
  initialSelectedIds = [],
  isAuthenticated = false,
  initialShortlistedIds = [],
}: {
  initialPolicies: InsurancePolicy[];
  initialCategory?: string;
  initialQuery?: string;
  initialSelectedIds?: string[];
  isAuthenticated?: boolean;
  initialShortlistedIds?: string[];
}) {
  const { items, addPolicy, removePolicy, clearCompare, isSelected } = useCompare();

  const [search, setSearch] = React.useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = React.useState(initialCategory);
  const [providerFilter, setProviderFilter] = React.useState("all");
  const [maxPremium, setMaxPremium] = React.useState<string>("");
  const [minCoverage, setMinCoverage] = React.useState<string>("");
  const [durationFilter, setDurationFilter] = React.useState("all");
  const [sortBy, setSortBy] = React.useState<"lowest_premium" | "highest_coverage">("lowest_premium");
  const [highlightDiffOnly, setHighlightDiffOnly] = React.useState(false);
  const [shortlisted, setShortlisted] = React.useState<string[]>(initialShortlistedIds);
  const [savingComparison, setSavingComparison] = React.useState(false);

  // Pre-seed compare items if ?policy=... passed in URL and compare list empty
  React.useEffect(() => {
    if (initialSelectedIds.length > 0 && items.length === 0) {
      initialSelectedIds.slice(0, 4).forEach((id) => {
        const found = initialPolicies.find((p) => p.id === id);
        if (found) {
          addPolicy({
            id: found.id,
            name: found.name,
            categoryId: found.category_id,
            categorySlug: found.category?.slug ?? "health",
          });
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = React.useMemo(() => {
    const map = new Map<string, string>();
    initialPolicies.forEach((p) => {
      if (p.category) map.set(p.category.slug, p.category.name);
    });
    return Array.from(map.entries());
  }, [initialPolicies]);

  const providers = React.useMemo(() => {
    const map = new Map<string, string>();
    initialPolicies.forEach((p) => {
      if (p.provider) map.set(p.provider.slug, p.provider.name);
    });
    return Array.from(map.entries());
  }, [initialPolicies]);

  const filteredPolicies = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const maxPrem = maxPremium ? Number(maxPremium) : null;
    const minCov = minCoverage ? Number(minCoverage) : null;

    const result = initialPolicies.filter((p) => {
      if (categoryFilter !== "all" && p.category?.slug !== categoryFilter) return false;
      if (providerFilter !== "all" && p.provider?.slug !== providerFilter) return false;
      if (maxPrem && Number.isFinite(maxPrem) && p.annual_premium_inr > maxPrem) return false;
      if (minCov && Number.isFinite(minCov) && p.sum_insured_inr < minCov) return false;
      if (durationFilter === "12" && p.duration_months !== 12) return false;
      if (durationFilter === "multi" && p.duration_months <= 12) return false;
      if (q) {
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.provider?.name.toLowerCase().includes(q) ?? false);
        if (!hit) return false;
      }
      return true;
    });

    return [...result].sort((a, b) =>
      sortBy === "lowest_premium"
        ? a.annual_premium_inr - b.annual_premium_inr
        : b.sum_insured_inr - a.sum_insured_inr
    );
  }, [initialPolicies, search, categoryFilter, providerFilter, maxPremium, minCoverage, durationFilter, sortBy]);

  const selectedPolicies = React.useMemo(
    () =>
      items
        .map((sel) => initialPolicies.find((p) => p.id === sel.id))
        .filter((p): p is InsurancePolicy => Boolean(p)),
    [items, initialPolicies]
  );

  const validation = validateComparablePolicies(selectedPolicies);
  const summary = buildComparisonSummary(selectedPolicies);

  async function toggleShortlist(policyId: string) {
    if (!isAuthenticated) {
      toast.info("Sign in to your customer account to save shortlisted policies.");
      return;
    }
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const exists = shortlisted.includes(policyId);
    if (exists) {
      await supabase
        .from("saved_shortlists")
        .delete()
        .eq("user_id", user.id)
        .eq("policy_id", policyId);
      setShortlisted((prev) => prev.filter((id) => id !== policyId));
      toast.success("Removed from shortlist.");
    } else {
      await supabase.from("saved_shortlists").insert({
        user_id: user.id,
        policy_id: policyId,
      });
      setShortlisted((prev) => [...prev, policyId]);
      toast.success("Saved to your account shortlist.");
    }
  }

  async function handleSaveComparison() {
    if (!isAuthenticated) {
      toast.info("Please login to save comparisons to your customer dashboard.");
      return;
    }
    if (!validation.compatible || selectedPolicies.length === 0) return;
    setSavingComparison(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const categorySlug = selectedPolicies[0].category?.slug ?? "general";
      const { error } = await supabase.from("saved_comparisons").insert({
        user_id: user.id,
        category_slug: categorySlug,
        title: `${selectedPolicies[0].category?.name ?? "Insurance"} Comparison (${selectedPolicies.length} plans)`,
        policy_ids: selectedPolicies.map((p) => p.id),
      });
      if (error) throw error;
      toast.success("Comparison saved to your account.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save comparison.");
    } finally {
      setSavingComparison(false);
    }
  }

  function handleDownloadCsv() {
    if (selectedPolicies.length === 0) return;
    const rows = [
      ["Attribute", ...selectedPolicies.map((p) => p.name)],
      ["Provider", ...selectedPolicies.map((p) => p.provider?.name ?? "Not available")],
      ["Annual Premium (INR)", ...selectedPolicies.map((p) => String(p.annual_premium_inr))],
      ["Payment Frequency", ...selectedPolicies.map((p) => p.payment_frequency)],
      ["Sum Insured (INR)", ...selectedPolicies.map((p) => String(p.sum_insured_inr))],
      ["Duration (Months)", ...selectedPolicies.map((p) => String(p.duration_months))],
      ["Waiting Period", ...selectedPolicies.map((p) => fieldOrNotAvailable(p.waiting_period_text))],
      ["Deductible", ...selectedPolicies.map((p) => fieldOrNotAvailable(p.deductible_text))],
      ["Co-payment", ...selectedPolicies.map((p) => fieldOrNotAvailable(p.copayment_text))],
      ["Sub-limits", ...selectedPolicies.map((p) => fieldOrNotAvailable(p.sub_limits_text))],
      ["Room Rent Limit", ...selectedPolicies.map((p) => fieldOrNotAvailable(p.room_rent_limit_text))],
      ["Eligibility", ...selectedPolicies.map((p) => fieldOrNotAvailable(p.eligibility_summary))],
      ["Renewal Terms", ...selectedPolicies.map((p) => fieldOrNotAvailable(p.renewal_terms))],
      ["Claim Procedure", ...selectedPolicies.map((p) => fieldOrNotAvailable(p.claim_process_summary))],
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "infoverse-policy-comparison.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const comparisonRows: Array<{
    key: string;
    label: string;
    render: (p: InsurancePolicy) => React.ReactNode;
  }> = [
    {
      key: "provider",
      label: "Provider",
      render: (p) => p.provider?.name ?? "Not available",
    },
    {
      key: "annual_premium_inr",
      label: "Premium & Frequency",
      render: (p) => (
        <div className="space-y-1">
          <p className="font-bold text-[#1746A2] dark:text-blue-400">
            {formatInr(p.annual_premium_inr)} / {p.payment_frequency}
          </p>
          {summary.lowestAnnualPremiumPolicyId === p.id && (
            <Badge variant="success">Lowest Displayed Annual Premium</Badge>
          )}
        </div>
      ),
    },
    {
      key: "sum_insured_inr",
      label: "Sum Insured / Coverage",
      render: (p) => (
        <div className="space-y-1">
          <p className="font-bold">{formatInrCompact(p.sum_insured_inr)}</p>
          {summary.highestCoveragePolicyId === p.id && (
            <Badge variant="purple">Highest Coverage in Selection</Badge>
          )}
        </div>
      ),
    },
    {
      key: "duration_months",
      label: "Policy Duration",
      render: (p) => `${p.duration_months} month(s)`,
    },
    {
      key: "coverage",
      label: "Main Coverage & Benefits",
      render: (p) => (
        <ul className="space-y-1 list-disc list-inside text-xs">
          {(p.coverage_highlights ?? []).length > 0
            ? p.coverage_highlights.map((h, i) => <li key={i}>{h}</li>)
            : "Not available"}
        </ul>
      ),
    },
    {
      key: "exclusions",
      label: "Key Exclusions",
      render: (p) =>
        p.exclusions && p.exclusions.length > 0 ? (
          <ul className="space-y-1 list-disc list-inside text-xs text-red-700 dark:text-red-300">
            {p.exclusions.map((ex) => (
              <li key={ex.id}>{ex.title}</li>
            ))}
          </ul>
        ) : (
          "Not available"
        ),
    },
    {
      key: "waiting_period_text",
      label: "Waiting Periods",
      render: (p) => fieldOrNotAvailable(p.waiting_period_text),
    },
    {
      key: "deductible_text",
      label: "Deductibles",
      render: (p) => fieldOrNotAvailable(p.deductible_text),
    },
    {
      key: "copayment_text",
      label: "Co-payment",
      render: (p) => fieldOrNotAvailable(p.copayment_text),
    },
    {
      key: "sub_limits_text",
      label: "Sub-limits",
      render: (p) => fieldOrNotAvailable(p.sub_limits_text),
    },
    {
      key: "room_rent_limit_text",
      label: "Room-Rent Limits",
      render: (p) => fieldOrNotAvailable(p.room_rent_limit_text),
    },
    {
      key: "addons",
      label: "Add-ons & Riders",
      render: (p) =>
        p.addons_available && p.addons_available.length > 0
          ? p.addons_available.join(", ")
          : "Not available",
    },
    {
      key: "eligibility_summary",
      label: "Eligibility",
      render: (p) => fieldOrNotAvailable(p.eligibility_summary),
    },
    {
      key: "renewal_terms",
      label: "Renewal Terms",
      render: (p) => fieldOrNotAvailable(p.renewal_terms),
    },
    {
      key: "claim_process_summary",
      label: "Claim Procedure",
      render: (p) => fieldOrNotAvailable(p.claim_process_summary),
    },
    {
      key: "important_terms",
      label: "Important Conditions",
      render: (p) => fieldOrNotAvailable(p.important_terms),
    },
  ];

  const visibleRows = highlightDiffOnly
    ? comparisonRows.filter((r) => summary.differingFieldKeys.includes(r.key))
    : comparisonRows;

  return (
    <div className="space-y-10">
      {/* Search & Multi-Criteria Filter Toolbar */}
      <Card className="no-print">
        <CardHeader>
          <CardTitle className="text-lg">Search & Filter Available Plans</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Label htmlFor="compare-search">Policy Name / Keyword</Label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="compare-search"
                placeholder="Search plans..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="compare-category">Category</Label>
            <SelectNative
              id="compare-category"
              className="mt-1.5"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(([slug, name]) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </SelectNative>
          </div>

          <div>
            <Label htmlFor="compare-provider">Provider</Label>
            <SelectNative
              id="compare-provider"
              className="mt-1.5"
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
            >
              <option value="all">All Providers</option>
              {providers.map(([slug, name]) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </SelectNative>
          </div>

          <div>
            <Label htmlFor="compare-max-prem">Max Premium (₹)</Label>
            <Input
              id="compare-max-prem"
              type="number"
              placeholder="e.g. 20000"
              className="mt-1.5"
              value={maxPremium}
              onChange={(e) => setMaxPremium(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="compare-min-cov">Min Coverage (₹)</Label>
            <Input
              id="compare-min-cov"
              type="number"
              placeholder="e.g. 500000"
              className="mt-1.5"
              value={minCoverage}
              onChange={(e) => setMinCoverage(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="compare-duration">Duration</Label>
            <SelectNative
              id="compare-duration"
              className="mt-1.5"
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
            >
              <option value="all">Any Duration</option>
              <option value="12">12 Months (Annual)</option>
              <option value="multi">Multi-Year (&gt;12 Months)</option>
            </SelectNative>
          </div>

          <div>
            <Label htmlFor="compare-sort">Sort Results</Label>
            <SelectNative
              id="compare-sort"
              className="mt-1.5"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "lowest_premium" | "highest_coverage")}
            >
              <option value="lowest_premium">Lowest Premium First</option>
              <option value="highest_coverage">Highest Coverage First</option>
            </SelectNative>
          </div>
        </CardContent>
      </Card>

      {/* Active Side-by-Side Comparison Matrix */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#101D3A] dark:text-white flex items-center gap-2">
              <GitCompareArrows className="h-5 w-5 text-[#6D5DFB]" />
              Side-by-Side Comparison ({selectedPolicies.length}/4 Selected)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Missing insurer fields are explicitly shown as &ldquo;Not available&rdquo;. Price alone does not designate a &ldquo;best&rdquo; policy.
            </p>
          </div>

          {selectedPolicies.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 no-print">
              <Button
                type="button"
                variant={highlightDiffOnly ? "accent" : "outline"}
                size="sm"
                onClick={() => setHighlightDiffOnly((v) => !v)}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {highlightDiffOnly ? "Show All Fields" : "Highlight Differences Only"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSaveComparison}
                disabled={savingComparison || !validation.compatible}
              >
                <Save className="h-3.5 w-3.5" />
                Save Comparison
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleDownloadCsv}>
                <Download className="h-3.5 w-3.5" />
                Download CSV
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={clearCompare}>
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </Button>
            </div>
          )}
        </div>

        {selectedPolicies.length === 0 ? (
          <AlertBox variant="info" title="No Policies Selected for Comparison">
            Click <strong>Add to Compare</strong> on up to 4 plans within the same insurance category below to compare premiums, waiting periods, deductibles, co-payments, and exclusions side-by-side.
          </AlertBox>
        ) : !validation.compatible ? (
          <AlertBox variant="warning" title="Incompatible Selection">
            {validation.reason}
          </AlertBox>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#dbe4f8] bg-white shadow-sm dark:border-slate-800 dark:bg-[#111b33]">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#dbe4f8] bg-[#F5F8FF] dark:border-slate-800 dark:bg-slate-900/70">
                  <th className="w-48 p-4 font-semibold text-[#101D3A] dark:text-white">
                    Comparison Criteria
                  </th>
                  {selectedPolicies.map((p) => (
                    <th key={p.id} className="min-w-[210px] p-4 align-top">
                      <div className="space-y-2">
                        <DemoDataBadge label="DEMO PLAN" />
                        <p className="text-base font-bold text-[#101D3A] dark:text-white">
                          {p.name}
                        </p>
                        <div className="flex flex-wrap gap-1.5 no-print">
                          <Button asChild size="sm">
                            <Link href={`/dashboard/applications/new?policyId=${p.id}`}>
                              Get Quote / Apply
                            </Link>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => removePolicy(p.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => {
                  const isDiff = summary.differingFieldKeys.includes(row.key);
                  return (
                    <tr
                      key={row.key}
                      className={cn(
                        "border-b border-slate-100 dark:border-slate-800/80",
                        isDiff && "bg-blue-50/40 dark:bg-blue-950/20"
                      )}
                    >
                      <td className="p-4 align-top font-semibold text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <span>{row.label}</span>
                          {isDiff && (
                            <span
                              className="h-2 w-2 rounded-full bg-[#6D5DFB]"
                              title="Differs across compared plans"
                            />
                          )}
                        </div>
                      </td>
                      {selectedPolicies.map((p) => (
                        <td
                          key={`${row.key}-${p.id}`}
                          className="p-4 align-top text-slate-700 dark:text-slate-300"
                        >
                          {row.render(p)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Filtered Policy Cards */}
      <section className="space-y-4 no-print">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Showing <strong>{filteredPolicies.length}</strong> available plan(s)
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredPolicies.map((policy) => {
            const selected = isSelected(policy.id);
            const isShortlisted = shortlisted.includes(policy.id);
            return (
              <Card key={policy.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="default">{policy.category?.name ?? "Insurance"}</Badge>
                    <button
                      type="button"
                      onClick={() => toggleShortlist(policy.id)}
                      aria-label={isShortlisted ? "Remove shortlist" : "Shortlist policy"}
                      className={cn(
                        "rounded-lg p-1.5 text-xs transition-colors cursor-pointer",
                        isShortlisted
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      )}
                    >
                      <Bookmark className={cn("h-4 w-4", isShortlisted && "fill-current")} />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">{policy.provider?.name}</p>
                  <CardTitle className="text-base">{policy.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F5F8FF] p-3 dark:bg-slate-900">
                    <div>
                      <p className="text-[11px] text-slate-500">Premium</p>
                      <p className="text-sm font-bold text-[#1746A2] dark:text-blue-400">
                        {formatInr(policy.annual_premium_inr)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Coverage</p>
                      <p className="text-sm font-bold">{formatInrCompact(policy.sum_insured_inr)}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {policy.description}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      variant={selected ? "secondary" : "outline"}
                      className="flex-1"
                      onClick={() =>
                        selected
                          ? removePolicy(policy.id)
                          : addPolicy({
                              id: policy.id,
                              name: policy.name,
                              categoryId: policy.category_id,
                              categorySlug: policy.category?.slug ?? "health",
                            })
                      }
                    >
                      {selected ? <Check className="h-3.5 w-3.5" /> : <GitCompareArrows className="h-3.5 w-3.5" />}
                      {selected ? "Selected" : "Add to Compare"}
                    </Button>
                    <Button asChild size="sm" className="flex-1">
                      <Link href={`/dashboard/applications/new?policyId=${policy.id}`}>
                        Get Quote
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
