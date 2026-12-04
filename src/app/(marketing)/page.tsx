import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Building2,
  Car,
  FileText,
  HeartPulse,
  Home,
  Layers,
  Plane,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertBox } from "@/components/ui/feedback";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { HomeSearchBar } from "@/components/homepage/home-search-bar";
import { FaqAccordion } from "@/components/homepage/faq-accordion";
import { PolicyCard } from "@/components/insurance/policy-card";
import { CATEGORY_DEFINITIONS } from "@/data/categories";
import { fetchFaqsFromDb, fetchPublishedPolicies } from "@/services/catalog";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  health: HeartPulse,
  life: Users,
  car: Car,
  bike: Bike,
  travel: Plane,
  home: Home,
  business: Building2,
  additional: Layers,
};

const CATEGORY_ACCENTS: Record<string, string> = {
  health: "bg-[#FCE8EC] text-[#9E0B22]",
  life: "bg-[#E7F8F0] text-[#0B875B]",
  car: "bg-[#E8F2FF] text-[#1E6CE0]",
  bike: "bg-[#FFF3E0] text-[#C87000]",
  travel: "bg-[#F3EAFF] text-[#7B3FE4]",
  home: "bg-[#FDECE7] text-[#C4451D]",
  business: "bg-[#E6F6F3] text-[#0D7A67]",
  additional: "bg-[#F6ECE9] text-[#6C5F5F]",
};

const FALLBACK_FAQS = [
  {
    question: "Is INFOVERSE an insurance company or licensed IRDAI intermediary?",
    answer:
      "No. INFOVERSE is an information and policy-management platform. All underwriting, policy issuance, and claim adjudication are performed exclusively by authorized insurance providers.",
  },
  {
    question: "How do Direct UPI payments work on INFOVERSE?",
    answer:
      "INFOVERSE generates a transaction-specific UPI QR code and UPI app intent (Google Pay, PhonePe, Paytm, BHIM). After paying, submit your UTR reference—payments remain Verification Pending until confirmed.",
  },
  {
    question: "Does paying an application premium immediately make my policy Active?",
    answer:
      "No. Verified payment moves your application to Awaiting Insurer confirmation. A policy becomes Active only after verified insurer issuance confirmation.",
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
    <div className="space-y-20 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FDFBF7] via-[#FDFBF7] to-[#E8FAF3]/70 pt-10 pb-16 sm:pt-16 sm:pb-20 dark:from-[#140E10] dark:via-[#140E10] dark:to-[#13261F]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EFE6E2] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A3B3B] shadow-2xs dark:border-[#352629] dark:bg-[#1D1517] dark:text-stone-300">
                <span className="h-2 w-2 rounded-full bg-[#00D285]" aria-hidden="true" />
                <span>A CLEARER WAY TO PROTECT WHAT MATTERS</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#1D1313] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] dark:text-white">
                Protect what matters.{" "}
                <span className="text-[#9E0B22] dark:text-[#e03e52]">
                  Secure your future.
                </span>
              </h1>

              <p className="max-w-xl text-base text-[#6C5F5F] sm:text-lg leading-relaxed dark:text-stone-300">
                Discover, compare and manage insurance with confidence.
                INFOVERSE brings your protection journey into one simple,
                thoughtful experience.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg" className="rounded-full px-6">
                  <Link href="/insurance">
                    Explore insurance
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-full px-6">
                  <Link href="/compare">
                    Compare policies
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right-hand Protection Overview Card (Matching Screenshot) */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl rounded-[28px] border border-[#EFE6E2] bg-white p-6 sm:p-7 shadow-[0_20px_50px_rgba(29,19,19,0.06)] dark:border-[#352629] dark:bg-[#1D1517]">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6C5F5F] dark:text-stone-400">
                      YOUR PROTECTION OVERVIEW
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold text-[#1D1313] dark:text-white">
                      One place. More peace of mind.
                    </h2>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#9E0B22] text-white shadow-xs">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Link
                    href="/health-insurance"
                    className="rounded-2xl bg-[#F6ECE9]/80 p-4 transition-colors hover:bg-[#F6ECE9] dark:bg-[#261b1d]"
                  >
                    <HeartPulse className="h-4 w-4 text-[#9E0B22] mb-2.5" />
                    <p className="text-sm font-bold text-[#1D1313] dark:text-white">Health cover</p>
                    <p className="text-xs text-[#6C5F5F] dark:text-stone-400 mt-0.5">
                      Explore care options
                    </p>
                  </Link>

                  <Link
                    href="/life-insurance"
                    className="rounded-2xl bg-[#F6ECE9]/80 p-4 transition-colors hover:bg-[#F6ECE9] dark:bg-[#261b1d]"
                  >
                    <Users className="h-4 w-4 text-[#00A86B] mb-2.5" />
                    <p className="text-sm font-bold text-[#1D1313] dark:text-white">Family security</p>
                    <p className="text-xs text-[#6C5F5F] dark:text-stone-400 mt-0.5">
                      Plan for tomorrow
                    </p>
                  </Link>

                  <Link
                    href="/car-insurance"
                    className="rounded-2xl bg-[#F6ECE9]/80 p-4 transition-colors hover:bg-[#F6ECE9] dark:bg-[#261b1d]"
                  >
                    <Car className="h-4 w-4 text-[#9E0B22] mb-2.5" />
                    <p className="text-sm font-bold text-[#1D1313] dark:text-white">Vehicle cover</p>
                    <p className="text-xs text-[#6C5F5F] dark:text-stone-400 mt-0.5">
                      Stay ready to move
                    </p>
                  </Link>

                  <Link
                    href="/dashboard/documents"
                    className="rounded-2xl bg-[#F6ECE9]/80 p-4 transition-colors hover:bg-[#F6ECE9] dark:bg-[#261b1d]"
                  >
                    <FileText className="h-4 w-4 text-[#00A86B] mb-2.5" />
                    <p className="text-sm font-bold text-[#1D1313] dark:text-white">Policy records</p>
                    <p className="text-xs text-[#6C5F5F] dark:text-stone-400 mt-0.5">
                      Keep details together
                    </p>
                  </Link>
                </div>

                <Link
                  href="/calculator"
                  className="mt-4 flex items-center gap-3 rounded-2xl border border-[#BCEFD9] bg-[#E8FAF3] p-4 transition-colors hover:bg-[#daf6eb] dark:border-emerald-900/50 dark:bg-emerald-950/30"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00D285] text-[#0D261C]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1D1313] dark:text-white">
                      Make an informed choice
                    </p>
                    <p className="text-xs text-[#4A3B3B] dark:text-stone-300">
                      Understand the details before you apply.
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-14 space-y-4">
            <h2 className="text-center text-lg font-bold text-[#1D1313] sm:text-xl dark:text-white">
              Find the Right Insurance for You
            </h2>
            <HomeSearchBar />
          </div>
        </div>
      </section>

      {/* INSURANCE FOR EVERY CHAPTER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1D1313] dark:text-white">
              Insurance for every chapter
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#6C5F5F] dark:text-stone-400">
              Start with what you want to protect. Explore the cover types, key terms and questions that matter.
            </p>
          </div>
          <Link
            href="/insurance"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9E0B22] hover:underline shrink-0"
          >
            View all insurance
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_DEFINITIONS.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.slug] ?? ShieldCheck;
            const accentClass = CATEGORY_ACCENTS[cat.slug] ?? "bg-[#F6ECE9] text-[#9E0B22]";
            return (
              <Link
                key={cat.slug}
                href={`/${cat.routeSlug}`}
                className="group relative overflow-hidden rounded-2xl border border-[#EFE6E2] bg-white p-6 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#9E0B22]/40 hover:shadow-md dark:border-[#352629] dark:bg-[#1D1517]"
              >
                <div className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-full ${accentClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#1D1313] dark:text-white">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs text-[#6C5F5F] leading-relaxed dark:text-stone-400">
                  {cat.tagline}
                </p>
                <div className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#9E0B22]">
                  Explore
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <Icon className="pointer-events-none absolute -bottom-3 -right-3 h-16 w-16 text-[#1D1313]/[0.04] dark:text-white/[0.04]" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED INSURANCE PLANS (FROM SUPABASE) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Published Policy Catalog"
          title="Featured Insurance Plans"
          description="Plans retrieved from Supabase PostgreSQL. Review coverage, waiting periods, deductibles, and exclusions side-by-side."
          actions={
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/compare">Compare All Plans</Link>
            </Button>
          }
        />

        {!featuredResult.configured ? (
          <AlertBox variant="warning" title="Supabase Configuration Needed for Plan Listings">
            Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            in <code>.env.local</code> to load published plans.
          </AlertBox>
        ) : featuredResult.error ? (
          <AlertBox variant="danger" title="Could Not Load Featured Plans">
            {featuredResult.error}
          </AlertBox>
        ) : featuredResult.data.length === 0 ? (
          <AlertBox variant="info" title="No Featured Plans Published">
            Publish featured plans in the Admin portal to display them here.
          </AlertBox>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredResult.data.map((policy) => (
              <PolicyCard key={policy.id} policy={policy} />
            ))}
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          centered
          eyebrow="Common Questions"
          title="Frequently Asked Questions"
          description="Clear answers on policy issuance confirmation, Direct UPI payments, and private document security."
        />
        <FaqAccordion items={faqs} />
        <div className="mt-6 text-center">
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/faq">View All FAQs</Link>
          </Button>
        </div>
      </section>

      {/* BOTTOM CRIMSON CTA BANNER (Matching Screenshot) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-3xl bg-[#9E0B22] p-8 sm:p-12 text-white shadow-xl lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">
              TAKE THE NEXT STEP
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              A better-informed decision starts here.
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Explore cover types, compare policy details and estimate your needs before you apply.
            </p>
          </div>
          <Button
            asChild
            variant="secondary"
            size="lg"
            className="rounded-full px-7 py-6 text-sm font-bold shrink-0"
          >
            <Link href="/calculator">
              Try premium calculator
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <p className="mt-8 text-xs text-[#6C5F5F] dark:text-stone-400 leading-relaxed">
          Important: INFOVERSE is an information and policy-management platform concept. It is not an insurer. Any product information, sample plans or indicative calculations must be verified with an authorized insurer or intermediary before purchase.
        </p>
      </section>
    </div>
  );
}
