import type { Metadata } from "next";
import { CategoryPageView } from "@/components/insurance/category-page-view";
import { getCategoryBySlug } from "@/data/categories";

export const metadata: Metadata = {
  title: "Additional Insurance Products",
  description: "Crop, education, pension/annuity, and personal accident insurance solutions on INFOVERSE.",
};

export default function AdditionalInsurancePage() {
  return <CategoryPageView category={getCategoryBySlug("additional")!} />;
}
