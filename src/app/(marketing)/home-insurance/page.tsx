import type { Metadata } from "next";
import { CategoryPageView } from "@/components/insurance/category-page-view";
import { getCategoryBySlug } from "@/data/categories";

export const metadata: Metadata = {
  title: "Home Insurance",
  description: "Building structure, contents, tenant, fire, natural disaster, and burglary insurance on INFOVERSE.",
};

export default function HomeInsurancePage() {
  return <CategoryPageView category={getCategoryBySlug("home")!} />;
}
