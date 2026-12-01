import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  GitCompareArrows,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertBox } from "@/components/ui/feedback";
import { SafeImage, SectionHeader } from "@/components/brand/infoverse-logo";
import { FaqAccordion } from "@/components/homepage/faq-accordion";
import { PolicyCard } from "@/components/insurance/policy-card";
import { ALL_PRODUCTS, type ProductTemplate } from "@/data/products-catalog";
import { fetchPublishedPolicies } from "@/services/catalog";

export async function ProductDetailView({
  product,
}: {
  product: ProductTemplate;
}) {
  const relatedProducts = ALL_PRODUCTS.filter((p) =>
    product.relatedSlugs.includes(p.slug)
  );
  const policiesResult = await fetchPublishedPolicies({
    categorySlug: product.categorySlug,
  });

  return (
    <div className="space-y-12 pb-20">
      {/* 1. Product Hero Section */}
      <section className="border-b border-[#dbe4f8] bg-gradient-to-b from-white to-[#EEF4FF] py-10 sm:py-14 dark:border-slate-800 dark:from-[#0b1224] dark:to-[#111b33]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href={product.categoryRoute}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline mb-5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {product.categorySlug.toUpperCase()} Category
          </Link>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="default">{product.categorySlug.toUpperCase()} PRODUCT GUIDE</Badge>
                <Badge variant="purple">19-Point Transparency Sheet</Badge>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#101D3A] sm:text-4xl dark:text-white">
                {product.name}
              </h1>
              <p className="text-base text-slate-600 sm:text-lg leading-relaxed dark:text-slate-300">
                {product.shortDescription}
              </p>

              {/* 17, 18, 19: Calculator, Compare, Get Quote */}
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild>
                  <Link href={`/calculator?category=${product.calculatorType}`}>
                    <Calculator className="h-4 w-4" />
                    Open Premium Estimator
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/compare?category=${product.categorySlug}`}>
                    <GitCompareArrows className="h-4 w-4" />
                    Compare Policies
                  </Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/contact?subject=Product%20Enquiry">
                    Get a Quote / Enquire
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#dbe4f8] bg-white p-3 shadow-md dark:border-slate-800 dark:bg-slate-900">
                <SafeImage
                  src={product.heroImage}
                  alt={product.heroImageAlt}
                  className="w-full h-auto rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* 2. Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Plain-Language Product Overview</CardTitle>
          </CardHeader>
          <CardContent className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {product.overview}
          </CardContent>
        </Card>

        {/* 3 & 4: What it covers + Who should consider */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                What This Insurance Covers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {product.covers.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#16A36A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-5 w-5 text-[#6D5DFB]" />
                Who Should Consider {product.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {product.whoShouldConsider.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6D5DFB]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* 5, 6, 7, 8: Coverage Limits, Benefits, Eligibility, Duration */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Coverage Limits & Sum Insured</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.coverageLimitsInfo}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Key Benefits & Important Features</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {product.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#16A36A] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Eligibility & Age Requirements</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.eligibility}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Policy Duration & Payment Frequency</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.durationAndFrequency}
            </CardContent>
          </Card>
        </div>

        {/* 9, 10, 11: Add-ons, Restrictions, Exclusions */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Optional Add-ons & Riders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {product.addonsAndRiders.map((addon) => (
                  <Badge key={addon} variant="purple">
                    {addon}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Waiting Periods, Deductibles & Limits</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p><strong>Waiting Period:</strong> {product.restrictions.waitingPeriod}</p>
              <p><strong>Deductible:</strong> {product.restrictions.deductible}</p>
              <p><strong>Co-payment:</strong> {product.restrictions.copayment}</p>
              <p><strong>Sub-limits:</strong> {product.restrictions.subLimits}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldAlert className="h-4 w-4 text-[#DC2626]" />
                Exclusions & Limitations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {product.exclusions.map((ex, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* 12, 13, 14: Required Documents, Claim Process, Renewal */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileCheck2 className="h-4 w-4 text-[#2563EB]" />
                Required Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {product.requiredDocuments.map((doc) => (
                  <li key={doc} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ClipboardList className="h-4 w-4 text-[#16A36A]" />
                Claim Process Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
                {product.claimProcess.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <RefreshCw className="h-4 w-4 text-[#F59E0B]" />
                Renewal & Cancellation
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.renewalAndCancellation}
            </CardContent>
          </Card>
        </div>

        {/* Available Demo Policies in this Category */}
        <section className="space-y-4">
          <SectionHeader
            eyebrow="Comparable Sample Plans"
            title={`Sample Plans in ${product.categorySlug.toUpperCase()} Category`}
            description="Plans below come directly from Supabase PostgreSQL and carry demo disclosures."
          />
          {!policiesResult.configured ? (
            <AlertBox variant="info" title="Supabase Connection Needed for Live Plan Listings">
              Connect your Supabase project to browse and apply for sample policies in this category.
            </AlertBox>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {policiesResult.data.slice(0, 3).map((pol) => (
                <PolicyCard key={pol.id} policy={pol} />
              ))}
            </div>
          )}
        </section>

        {/* 15. Product FAQs */}
        <section className="max-w-4xl space-y-4">
          <h2 className="text-xl font-bold text-[#101D3A] dark:text-white">
            Frequently Asked Questions — {product.name}
          </h2>
          <FaqAccordion items={product.faqs} />
        </section>

        {/* 16. Related Insurance Products */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#101D3A] dark:text-white">
              Related Insurance Products
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((rel) => (
                <Card key={rel.slug}>
                  <CardHeader>
                    <CardTitle className="text-base">{rel.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {rel.shortDescription}
                    </p>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/insurance/${rel.categorySlug}/${rel.slug}`}>
                        Read Product Guide
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
