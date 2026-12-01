import type { Metadata } from "next";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CalculatorWorkbench } from "@/components/calculator/calculator-workbench";
import { fetchPublishedPolicies } from "@/services/catalog";

export const metadata: Metadata = {
  title: "Insurance Premium Calculators",
  description:
    "Interactive INR premium estimators for Health, Life, Car, Bike, Travel, Home, Business, Personal Accident, Education, Pension, and Crop insurance.",
};

export default async function CalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const policiesResult = await fetchPublishedPolicies();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <SectionHeader
        eyebrow="Transparent INR (₹) Estimators"
        title="Insurance Premium Calculators"
        description="Estimate approximate annual protection costs across every insurance category. All calculator results are clearly marked demo estimates and are not guaranteed insurer quotes."
      />
      <CalculatorWorkbench
        initialCategory={sp.category || "health"}
        availablePolicies={policiesResult.data}
      />
    </div>
  );
}
