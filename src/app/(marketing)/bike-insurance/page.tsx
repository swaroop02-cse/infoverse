import type { Metadata } from "next";
import { CategoryPageView } from "@/components/insurance/category-page-view";
import { getCategoryBySlug } from "@/data/categories";

export const metadata: Metadata = {
  title: "Bike Insurance",
  description: "Two-wheeler third-party, comprehensive, personal accident cover, and renewal tracking on INFOVERSE.",
};

export default function BikeInsurancePage() {
  return <CategoryPageView category={getCategoryBySlug("bike")!} />;
}
