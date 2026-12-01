import type { InsurancePolicy } from "@/types/database";

export interface ComparisonValidation {
  compatible: boolean;
  reason?: string;
}

export interface ComparisonSummary {
  plans: InsurancePolicy[];
  lowestAnnualPremiumPolicyId: string | null;
  highestCoveragePolicyId: string | null;
  differingFieldKeys: string[];
}

export function validateComparablePolicies(policies: InsurancePolicy[]): ComparisonValidation {
  if (policies.length === 0) {
    return { compatible: false, reason: "Select at least one policy to compare." };
  }
  if (policies.length > 4) {
    return { compatible: false, reason: "You can compare up to 4 policies side-by-side." };
  }
  const categoryIds = new Set(policies.map((p) => p.category_id));
  if (categoryIds.size > 1) {
    return {
      compatible: false,
      reason: "Incompatible categories cannot be compared side-by-side. Select policies within the same insurance category.",
    };
  }
  return { compatible: true };
}

export function buildComparisonSummary(policies: InsurancePolicy[]): ComparisonSummary {
  if (policies.length === 0) {
    return {
      plans: [],
      lowestAnnualPremiumPolicyId: null,
      highestCoveragePolicyId: null,
      differingFieldKeys: [],
    };
  }

  // Only identify lowest displayed premium when comparable annual frequency data exists
  const annualPlans = policies.filter(
    (p) => p.payment_frequency.toLowerCase() === "annual" && Number.isFinite(p.annual_premium_inr)
  );
  const lowestAnnualPremiumPolicyId =
    annualPlans.length >= 2
      ? [...annualPlans].sort((a, b) => a.annual_premium_inr - b.annual_premium_inr)[0]?.id ?? null
      : null;

  const highestCoveragePolicyId =
    policies.length >= 2
      ? [...policies].sort((a, b) => b.sum_insured_inr - a.sum_insured_inr)[0]?.id ?? null
      : null;

  const fieldAccessors: Record<string, (p: InsurancePolicy) => string> = {
    annual_premium_inr: (p) => String(p.annual_premium_inr),
    sum_insured_inr: (p) => String(p.sum_insured_inr),
    duration_months: (p) => String(p.duration_months),
    waiting_period_text: (p) => p.waiting_period_text || "Not available",
    deductible_text: (p) => p.deductible_text || "Not available",
    copayment_text: (p) => p.copayment_text || "Not available",
    sub_limits_text: (p) => p.sub_limits_text || "Not available",
    room_rent_limit_text: (p) => p.room_rent_limit_text || "Not available",
    renewal_terms: (p) => p.renewal_terms || "Not available",
    eligibility_summary: (p) => p.eligibility_summary || "Not available",
  };

  const differingFieldKeys = Object.entries(fieldAccessors)
    .filter(([, getter]) => new Set(policies.map(getter)).size > 1)
    .map(([key]) => key);

  return {
    plans: policies,
    lowestAnnualPremiumPolicyId,
    highestCoveragePolicyId,
    differingFieldKeys,
  };
}

export function fieldOrNotAvailable(value: string | null | undefined): string {
  if (!value || !value.trim()) return "Not available";
  return value;
}
