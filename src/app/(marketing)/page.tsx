import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Building2,
  Car,
  CheckCircle2,
  ClipboardCheck,
  FileLock2,
  Headphones,
  HeartPulse,
  Home,
  Layers,
  Plane,
  Scale,
  ShieldCheck,
  Sparkles,
  Bike,
  Calculator,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertBox } from "@/components/ui/feedback";
import { DemoDataBadge, SafeImage, SectionHeader } from "@/components/brand/infoverse-logo";
import { HomeSearchBar } from "@/components/homepage/home-search-bar";
import { FaqAccordion } from "@/components/homepage/faq-accordion";
import { PolicyCard } from "@/components/insurance/policy-card";
import { CATEGORY_DEFINITIONS } from "@/data/categories";
import { fetchFaqsFromDb, fetchPublishedPolicies } from "@/services/catalog";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  health: HeartPulse,
  life: ShieldCheck,
  car: Car,
  bike: Bike,
  travel: Plane,
  home: Home,
  business: Building2,
  additional: Layers,
};

const WHY_CHOOSE_ITEMS = [
  {
    icon: Scale,
    title: "Easy Policy Comparison",
    desc: "Compare up to 4 compatible plans side-by-side across premiums, waiting periods, deductibles, and exclusions.",
  },
  {
    icon: CheckCircle2,
    title: "Transparent Information",
    desc: "Plain-language explanations of coverage limits, co-payments, sub-limits, and regulatory non-intermediary clarity.",
  },
  {
    icon: FileLock2,
    title: "Secure Document Management",
    desc: "Private Supabase Storage buckets with short-lived signed URLs for policy PDFs, KYC, and claim proof.",
  },
  {
    icon: ClipboardCheck,
    title: "Simple Claim Tracking",
    desc: "Category-specific document checklists, timestamped claim timelines, and clear separation of insurer decisions.",
  },
  {
    icon: BellRing,
    title: "Renewal Notifications",
    desc: "Automated 30, 15, 7, and expiry-day reminder workflows backed by server-side notification scheduling.",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    desc: "Built-in ticket portal and WhatsApp desk for application assistance, renewals, and grievance redressal.",
  },
];

const HOW_IT_WORKS_STEPS = [
  { step: "1", title: "Choose an insurance category", desc: "Explore Health, Life, Car, Bike, Travel, Home, Business, or specialized covers." },
  { step: "2", title: "Enter your requirements", desc: "Use our interactive calculators to estimate protection levels in INR (₹)." },
  { step: "3", title: "Compare available policies", desc: "Highlight differences in benefits, waiting periods, deductibles, and limits." },
  { step: "4", title: "Select a suitable plan", desc: "Review full policy disclosures, exclusions, and eligibility criteria." },
  { step: "5", title: "Apply & complete process", desc: "Submit your guided application and complete payment verification securely." },
  { step: "6", title: "Manage from dashboard", desc: "Access private documents, renewal countdowns, and claims anytime." },
];

const DEMO_STATISTICS = [
  { label: "Registered Customers", value: "12,400+", note: "Demo Illustration" },
  { label: "Policies Managed", value: "18,950+", note: "Demo Illustration" },
  { label: "Providers Listed", value: "4 Demo", note: "Demo Configurations" },
  { label: "Claims Supported", value: "3,200+", note: "Demo Illustration" },
];

const DEMO_TESTIMONIALS = [
  {
    name: "Ananya Verma (Demo)",
    city: "Bengaluru",
    category: "Health Insurance",
    quote:
      "Having room-rent sub-limits and pre-existing waiting periods compared side-by-side made selecting our family floater structure clear and stress-free.",
  },
  {
    name: "Rohan Kulkarni (Demo)",
    city: "Pune",
    category: "Car Insurance",
    quote:
      "The motor claim checklist showed exactly which RC, licence, and workshop estimate documents to upload to my private vault.",
  },
  {
    name: "Meera Nair (Demo)",
    city: "Kochi",
    category: "Travel & Term Life",
    quote:
      "Renewal countdown alerts and having every policy certificate organized in one dashboard keeps our entire household covered on time.",
  },
];

const FALLBACK_FAQS = [
  {
    question: "Is INFOVERSE an insurance company or licensed IRDAI intermediary?",
    answer:
      "No. INFOVERSE is a software platform for policy discovery, comparison, application management, and claims tracking. All underwriting, policy issuance, and claim adjudication are performed exclusively by authorized insurance providers.",
  },
  {
    question: "Are the sample policies and calculator numbers actual insurance offers?",
    answer:
      "No. All plans and numbers labeled DEMO DATA are illustrative configurations for demonstration. Actual pricing requires authorized insurer quotations.",
  },
  {
    question: "Does paying an application premium immediately make my policy Active?",
    answer:
      "No. Successful payment moves your application to Awaiting Insurer confirmation. A policy becomes Active only after verified insurer issuance confirmation.",
  },
];

export default async function HomePage() {
  const [featuredResult, faqResult] = await Promise.all([
    fetchPublishedPolicies({ featuredOnly: true }),
    fetchFaqsFromDb(),
  ]);

  const faqs =
    faqResult.configured && faqResult.data.length > 0
      ? faqResult.data.slice(0, 5).map((f) => ({ question: f.question, answer: f.answer }))
      : FALLBACK_FAQS;

  return (
    <div className="space-y-20 pb-20">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#dbe4f8] bg-gradient-to-b from-white via-[#F5F8FF] to-[#EEF4FF] pt-10 pb-16 sm:pt-16 sm:pb-20 dark:border-slate-800 dark:from-[#0b1224] dark:via-[#0e172e] dark:to-[#111b33]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1746A2] shadow-xs dark:border-blue-800 dark:bg-slate-900 dark:text-blue-300">
                <Sparkles className="h-3.5 w-3.5 text-[#6D5DFB]" />
                <span>INFOVERSE • &ldquo;Your Protection, Your Future.&rdquo;</span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-[#101D3A] sm:text-5xl lg:leading-[1.12] dark:text-white">
                Protect What Matters.{" "}
                <span className="text-[#1746A2] dark:text-blue-400">
                  Secure Your Future.
                </span>
              </h1>

              <p className="max-w-xl text-base text-slate-600 sm:text-lg leading-relaxed dark:text-slate-300">
                Discover, compare and manage insurance policies with confidence.
                INFOVERSE makes protecting your health, family, vehicle and
                future simple.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href="/insurance">
                    Explore Insurance
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/compare">Compare Policies</Link>
                </Button>
                <Button asChild variant="ghost" size="lg">
                  <Link href="/calculator">
                    <Calculator className="h-4 w-4" />
                    Premium Calculators
                  </Link>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A36A]" />
                  INR (₹) Transparent Comparison
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A36A]" />
                  Private Supabase Document Vault
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A36A]" />
                  50+ Detailed Product Guides
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl overflow-hidden rounded-3xl border border-[#dbe4f8] bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <SafeImage
                  src="/images/hero-protection.jpg"
                  fallbackSrc="/images/categories/life.svg"
                  alt="INFOVERSE digital insurance protection shield covering health, motor, home and policy security"
                  className="w-full h-auto rounded-2xl object-cover"
                />
              </div>
            </div>
          </div>

          {/* FIND THE RIGHT INSURANCE SEARCH */}
          <div className="mt-14 space-y-5">
            <h2 className="text-center text-xl font-bold text-[#101D3A] sm:text-2xl dark:text-white">
              Find the Right Insurance for You
            </h2>
            <HomeSearchBar />
          </div>
        </div>
      </section>

      {/* INSURANCE CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Coverage Categories"
          title="Explore Insurance Across Every Life & Business Need"
          description="Select a category to inspect benefits, exclusions, eligibility, category-specific calculators, and individual product guides."
          actions={
            <Button asChild variant="outline">
              <Link href="/insurance">View All 50 Products</Link>
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_DEFINITIONS.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.slug] ?? ShieldCheck;
            return (
              <Link
                key={cat.slug}
                href={`/${cat.routeSlug}`}
                className="group rounded-2xl border border-[#dbe4f8] bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#2563EB] hover:shadow-md dark:border-slate-800 dark:bg-[#111b33]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1746A2] group-hover:bg-[#1746A2] group-hover:text-white transition-colors dark:bg-blue-950/60 dark:text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#2563EB] transition-colors" />
                </div>
                <h3 className="text-base font-bold text-[#101D3A] dark:text-white">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed dark:text-slate-400">
                  {cat.tagline}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED INSURANCE PLANS (FROM SUPABASE) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Sample Policy Catalog"
          title="Featured Insurance Plans"
          description="Live plans retrieved from Supabase PostgreSQL. All demo plans are clearly marked and never represent actual insurer quotations."
          actions={
            <Button asChild variant="secondary">
              <Link href="/compare">Compare All Plans</Link>
            </Button>
          }
        />

        {!featuredResult.configured ? (
          <AlertBox variant="warning" title="Supabase Configuration Needed for Live Plan Records">
            Live comparable policy plans load exclusively from Supabase PostgreSQL. Configure{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            in <code>.env.local</code> and apply <code>supabase/migrations</code> +{" "}
            <code>supabase/seed.sql</code> to populate featured plans. Meanwhile, explore all{" "}
            <Link href="/insurance" className="underline font-semibold">
              50 detailed product guides
            </Link>{" "}
            and{" "}
            <Link href="/calculator" className="underline font-semibold">
              premium estimators
            </Link>
            .
          </AlertBox>
        ) : featuredResult.error ? (
          <AlertBox variant="danger" title="Could Not Load Featured Plans">
            {featuredResult.error}
          </AlertBox>
        ) : featuredResult.data.length === 0 ? (
          <AlertBox variant="info" title="No Featured Plans Published">
            Run <code>supabase/seed.sql</code> or publish featured plans in the Admin portal to display them here.
          </AlertBox>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredResult.data.map((policy) => (
              <PolicyCard key={policy.id} policy={policy} />
            ))}
          </div>
        )}
      </section>

      {/* WHY CHOOSE INFOVERSE */}
      <section className="bg-white py-16 border-y border-[#dbe4f8] dark:bg-[#0f172a] dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            centered
            eyebrow="Built for Clarity & Trust"
            title="Why Choose INFOVERSE"
            description="Every module prioritizes plain-English policy disclosures, private document security, and end-to-end policy lifecycle control."
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="border-[#dbe4f8] bg-[#F5F8FF]/60 dark:bg-[#111b33]">
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[#1746A2] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.desc}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          centered
          eyebrow="Simple Guided Process"
          title="How It Works"
          description="Six transparent steps from discovering the right category to managing renewals and claims in your customer dashboard."
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex gap-4 rounded-2xl border border-[#dbe4f8] bg-white p-5 dark:border-slate-800 dark:bg-[#111b33]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#6D5DFB] text-sm font-bold text-white">
                {item.step}
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#101D3A] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* STATISTICS (DEMO CONTENT CLEARLY LABELED) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#101D3A] p-8 sm:p-10 text-white shadow-xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Platform Scale Indicators</h2>
              <p className="text-sm text-slate-300 mt-1">
                Sample benchmark counters displayed until live production metrics are enabled.
              </p>
            </div>
            <DemoDataBadge label="DEMO DATA – ILLUSTRATIVE METRICS" />
          </div>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {DEMO_STATISTICS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-700/80 bg-slate-900/50 p-5"
              >
                <p className="text-2xl sm:text-3xl font-bold text-blue-400">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{stat.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (DEMO) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Sample Customer Feedback"
          title="Built Around Real Policyholder Workflows"
          description="Sample scenario testimonials illustrating how Indian households and SMEs organize coverage on INFOVERSE (Demo Content)."
        />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {DEMO_TESTIMONIALS.map((t) => (
            <Card key={t.name}>
              <CardHeader className="pb-2">
                <div className="mb-2">
                  <DemoDataBadge label="DEMO TESTIMONIAL" />
                </div>
                <CardTitle className="text-base">{t.name}</CardTitle>
                <p className="text-xs text-slate-500">
                  {t.city} • {t.category}
                </p>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          centered
          eyebrow="Common Questions"
          title="Frequently Asked Questions"
          description="Clear answers on demo data disclosures, policy issuance confirmation, and document privacy."
        />
        <FaqAccordion items={faqs} />
        <div className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link href="/faq">View All FAQs</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
