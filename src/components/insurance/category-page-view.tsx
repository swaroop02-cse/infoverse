import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  FileText,
  GitCompareArrows,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertBox } from "@/components/ui/feedback";
import { SafeImage, SectionHeader } from "@/components/brand/infoverse-logo";
import { FaqAccordion } from "@/components/homepage/faq-accordion";
import { PolicyCard } from "@/components/insurance/policy-card";
import type { CategoryDefinition } from "@/data/categories";
import { getProductsByCategorySlug } from "@/data/products-catalog";
import { fetchFaqsFromDb, fetchPublishedPolicies } from "@/services/catalog";

export async function CategoryPageView({
  category,
}: {
  category: CategoryDefinition;
}) {
  const products = getProductsByCategorySlug(category.slug);
  const [policiesResult, dbFaqsResult] = await Promise.all([
    fetchPublishedPolicies({ categorySlug: category.slug }),
    fetchFaqsFromDb(category.slug),
  ]);

  const combinedFaqs = [
    ...category.faqs,
    ...(dbFaqsResult.configured
      ? dbFaqsResult.data
          .filter((f) => f.category_slug === category.slug)
          .map((f) => ({ question: f.question, answer: f.answer }))
      : []),
  ];

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Hero Section */}
      <section className="border-b border-[#dbe4f8] bg-gradient-to-b from-white to-[#EEF4FF] py-12 sm:py-16 dark:border-slate-800 dark:from-[#0b1224] dark:to-[#111b33]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">Insurance Category</Badge>
                <Badge variant="purple">{products.length} Product Guides</Badge>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#101D3A] sm:text-4xl dark:text-white">
                {category.name}
              </h1>
              <p className="text-base text-slate-600 sm:text-lg leading-relaxed dark:text-slate-300">
                {category.description}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href={`/calculator?category=${category.calculatorSlug}`}>
                    <Calculator className="h-4 w-4" />
                    Calculate Estimate
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href={`/compare?category=${category.slug}`}>
                    <GitCompareArrows className="h-4 w-4" />
                    Compare Plans
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/dashboard/applications/new">
                    Get Quote / Apply
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#dbe4f8] bg-white p-3 shadow-md dark:border-slate-800 dark:bg-slate-900">
                <SafeImage
                  src={category.heroImage}
                  alt={category.heroImageAlt}
                  className="w-full h-auto rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Overview, Benefits, Coverage, Eligibility & Exclusions */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Overview — How {category.name} Works</CardTitle>
          </CardHeader>
          <CardContent className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {category.overview}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className="h-5 w-5 text-[#16A36A]" />
                Key Benefits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {category.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A36A]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                Typical Coverage Scope
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {category.coverageScope.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-5 w-5 text-[#1746A2]" />
                General Eligibility
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {category.eligibility}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldAlert className="h-5 w-5 text-[#DC2626]" />
                Common Exclusions & Limitations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {category.exclusions.map((e, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 3. Dedicated Product Guides Under This Category */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Product Encyclopedia"
          title={`${category.name} Products (${products.length})`}
          description="Select any specialized product below to view complete coverage terms, waiting periods, exclusions, claim steps, and required documents."
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((prod) => (
            <Card key={prod.slug} className="flex flex-col justify-between hover:border-[#2563EB] transition-colors">
              <CardHeader>
                <CardTitle className="text-base">{prod.name}</CardTitle>
                <CardDescription className="leading-relaxed">
                  {prod.shortDescription}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href={`/insurance/${category.slug}/${prod.slug}`}>
                    Explore {prod.name}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Available Comparable Policies from Supabase */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Sample Policy Catalog"
          title={`Available ${category.name} Plans`}
          description="Live plans persisted in Supabase PostgreSQL. Sample entries are clearly labeled as demo data."
        />
        {!policiesResult.configured ? (
          <AlertBox variant="warning" title="Connect Supabase to View Live Comparable Plans">
            Live comparable policy listings require Supabase configuration. Product education guides and estimators above remain available.
          </AlertBox>
        ) : policiesResult.data.length === 0 ? (
          <AlertBox variant="info" title="No Published Plans Yet">
            No demo or live plans are currently published in this category. Administrators can publish plans from the Admin Portal.
          </AlertBox>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {policiesResult.data.map((policy) => (
              <PolicyCard key={policy.id} policy={policy} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Claim Document Checklist */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>Claim & Verification Document Checklist — {category.name}</CardTitle>
            <CardDescription>
              Typical documents requested when filing a claim (specific insurers may request additional evidence).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {category.documentChecklist.map((doc) => (
              <div
                key={doc.name}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#dbe4f8] bg-[#F5F8FF]/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div>
                  <p className="text-sm font-semibold text-[#101D3A] dark:text-white">
                    {doc.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {doc.description}
                  </p>
                </div>
                <Badge variant={doc.required ? "default" : "secondary"}>
                  {doc.required ? "Standard" : "If Applicable"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* 6. FAQs */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader centered title={`${category.name} FAQs`} />
        <FaqAccordion items={combinedFaqs} />
      </section>
    </div>
  );
}
