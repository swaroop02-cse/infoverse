import type { Metadata } from "next";
import { CategoryPageView } from "@/components/insurance/category-page-view";
import { getCategoryBySlug } from "@/data/categories";

export const metadata: Metadata = {
  title: "Car Insurance",
  description: "Third-party, own-damage, comprehensive car insurance and motor add-ons on INFOVERSE.",
};

export default function CarInsurancePage() {
  return <CategoryPageView category={getCategoryBySlug("car")!} />;
}
