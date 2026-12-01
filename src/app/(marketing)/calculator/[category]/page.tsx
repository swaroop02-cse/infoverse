import type { Metadata } from "next";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CalculatorWorkbench } from "@/components/calculator/calculator-workbench";
import { fetchPublishedPolicies } from "@/services/catalog";

export const metadata: Metadata = {
  title: "Category Premium Calculator",
};

export default async function CategoryCalculatorPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const policiesResult = await fetchPublishedPolicies();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <SectionHeader
        eyebrow="Interactive Estimator"
        title="Calculate Your Estimated Premium"
        description="Server-validated demo calculation model in INR (₹)."
      />
      <CalculatorWorkbench
        initialCategory={category}
        availablePolicies={policiesResult.data}
      />
    </div>
  );
}
