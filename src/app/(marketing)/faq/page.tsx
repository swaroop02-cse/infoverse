import type { Metadata } from "next";
import { SectionHeader } from "@/components/brand/infoverse-logo";
import { FaqAccordion } from "@/components/homepage/faq-accordion";
import { fetchFaqsFromDb } from "@/services/catalog";
import { CATEGORY_DEFINITIONS } from "@/data/categories";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers on INFOVERSE comparison tools, calculators, demo disclosures, claims, and document security.",
};

export default async function FaqPage() {
  const dbFaqs = await fetchFaqsFromDb();
  const categoryFaqs = CATEGORY_DEFINITIONS.flatMap((c) => c.faqs);
  const items =
    dbFaqs.configured && dbFaqs.data.length > 0
      ? [...dbFaqs.data.map((f) => ({ question: f.question, answer: f.answer })), ...categoryFaqs]
      : categoryFaqs;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <SectionHeader
        centered
        eyebrow="Help & Knowledge Base"
        title="Frequently Asked Questions"
        description="Everything you need to know about comparing policies, estimating premiums, uploading private documents, and tracking claims."
      />
      <FaqAccordion items={items} />
    </div>
  );
}
