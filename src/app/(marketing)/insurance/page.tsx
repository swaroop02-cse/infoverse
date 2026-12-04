import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { CatalogExplorer } from "@/components/insurance/catalog-explorer";
import { CATEGORY_DEFINITIONS } from "@/data/categories";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "All Insurance Products & Categories",
  description:
    "Explore all 8 insurance categories and 50 dedicated product guides across Health, Life, Car, Bike, Travel, Home, Business, and Specialty insurance.",
};

export default function InsuranceDirectoryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <SectionHeader
        eyebrow="Complete Insurance Catalog"
        title="Explore Every Insurance Category & Product"
        description="Discover transparent product details, waiting periods, exclusions, claim procedures, and interactive estimators across 50 insurance product lines."
        actions={
          <Button asChild>
            <Link href="/compare">
              Compare Plans
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {CATEGORY_DEFINITIONS.map((cat) => (
          <Link
            key={cat.slug}
            href={`/${cat.routeSlug}`}
            className="rounded-xl border border-[#EFE6E2] bg-white px-3 py-3 text-center text-xs font-semibold text-[#1D1313] hover:border-[#9E0B22] hover:text-[#9E0B22] transition-colors dark:border-slate-800 dark:bg-[#1D1517] dark:text-slate-100"
          >
            {cat.shortName}
          </Link>
        ))}
      </div>

      <CatalogExplorer />
    </div>
  );
}
