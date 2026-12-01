import type { Metadata } from "next";
import { CategoryPageView } from "@/components/insurance/category-page-view";
import { getCategoryBySlug } from "@/data/categories";

export const metadata: Metadata = {
  title: "Travel Insurance",
  description: "Domestic, international, student, family, senior, and multi-trip travel protection on INFOVERSE.",
};

export default function TravelInsurancePage() {
  return <CategoryPageView category={getCategoryBySlug("travel")!} />;
}
