import type { Metadata } from "next";
import { CategoryPageView } from "@/components/insurance/category-page-view";
import { getCategoryBySlug } from "@/data/categories";

export const metadata: Metadata = {
  title: "Life Insurance",
  description: "Term life, whole life, endowment, money-back, ULIP, child, and retirement insurance plans on INFOVERSE.",
};

export default function LifeInsurancePage() {
  return <CategoryPageView category={getCategoryBySlug("life")!} />;
}
