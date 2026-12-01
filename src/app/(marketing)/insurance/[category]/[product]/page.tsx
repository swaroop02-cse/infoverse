import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/insurance/product-detail-view";
import { ALL_PRODUCTS, getProductBySlugs } from "@/data/products-catalog";

export async function generateStaticParams() {
  return ALL_PRODUCTS.map((p) => ({
    category: p.categorySlug,
    product: p.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; product: string }>;
}): Promise<Metadata> {
  const { category, product } = await params;
  const item = getProductBySlugs(category, product);
  if (!item) return { title: "Product Not Found" };
  return {
    title: item.name,
    description: item.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ category: string; product: string }>;
}) {
  const { category, product } = await params;
  const item = getProductBySlugs(category, product);
  if (!item) notFound();
  return <ProductDetailView product={item} />;
}
