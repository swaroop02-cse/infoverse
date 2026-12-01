"use client";

import * as React from "react";
import Link from "next/link";
import { Check, GitCompareArrows, ArrowRight, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { useCompare } from "@/components/providers/app-providers";
import { formatInr, formatInrCompact } from "@/lib/utils";
import type { InsurancePolicy } from "@/types/database";

export function PolicyCard({ policy }: { policy: InsurancePolicy }) {
  const { addPolicy, removePolicy, isSelected } = useCompare();
  const selected = isSelected(policy.id);
  const categorySlug = policy.category?.slug ?? "health";
  const categoryName = policy.category?.name ?? "Insurance";

  return (
    <Card className="flex flex-col justify-between hover:shadow-md transition-shadow">
      <div>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <Badge variant="default">{categoryName}</Badge>
            {policy.is_demo && <DemoDataBadge label="DEMO DATA" />}
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {policy.provider?.name ?? "Configured Demo Provider"}
          </p>
          <CardTitle className="mt-1 text-lg text-[#101D3A] dark:text-white">
            {policy.name}
          </CardTitle>
          {policy.tagline && (
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
              {policy.tagline}
            </p>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F5F8FF] p-3 dark:bg-slate-900/70">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Est. Premium
              </p>
              <p className="text-base font-bold text-[#1746A2] dark:text-blue-400">
                {formatInr(policy.annual_premium_inr)}
                <span className="text-[11px] font-normal text-slate-500">
                  /{policy.payment_frequency === "Annual" ? "yr" : policy.payment_frequency}
                </span>
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                Coverage
              </p>
              <p className="text-base font-bold text-[#101D3A] dark:text-white">
                {formatInrCompact(policy.sum_insured_inr)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <span>Duration: {policy.duration_months} month(s)</span>
            <span>Code: {policy.plan_code}</span>
          </div>

          <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            {(policy.coverage_highlights ?? []).slice(0, 4).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16A36A] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </div>

      <CardFooter className="flex flex-col gap-2 pt-2">
        <div className="grid grid-cols-2 gap-2 w-full">
          <Button
            type="button"
            variant={selected ? "secondary" : "outline"}
            size="sm"
            onClick={() =>
              selected
                ? removePolicy(policy.id)
                : addPolicy({
                    id: policy.id,
                    name: policy.name,
                    categoryId: policy.category_id,
                    categorySlug,
                  })
            }
          >
            {selected ? <Check className="h-3.5 w-3.5" /> : <GitCompareArrows className="h-3.5 w-3.5" />}
            {selected ? "In Compare" : "Compare"}
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/compare?category=${categorySlug}&policy=${policy.id}`}>
              View Details
            </Link>
          </Button>
        </div>
        <Button asChild size="sm" className="w-full">
          <Link href={`/dashboard/applications/new?policyId=${policy.id}`}>
            Get Quote / Apply
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
