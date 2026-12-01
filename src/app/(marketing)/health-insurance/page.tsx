import type { Metadata } from "next";
import { CategoryPageView } from "@/components/insurance/category-page-view";
import { getCategoryBySlug } from "@/data/categories";

export const metadata: Metadata = {
  title: "Health Insurance",
  description: "Individual, family floater, senior citizen, critical illness, top-up, and group health plans on INFOVERSE.",
};

export default function HealthInsurancePage() {
  return <CategoryPageView category={getCategoryBySlug("health")!} />;
}
