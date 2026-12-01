import type { Metadata } from "next";
import { CategoryPageView } from "@/components/insurance/category-page-view";
import { getCategoryBySlug } from "@/data/categories";

export const metadata: Metadata = {
  title: "Business Insurance",
  description: "Commercial property, marine, public liability, professional indemnity, cyber, and group health cover on INFOVERSE.",
};

export default function BusinessInsurancePage() {
  return <CategoryPageView category={getCategoryBySlug("business")!} />;
}
