import type { MetadataRoute } from "next";
import { CATEGORY_DEFINITIONS } from "@/data/categories";
import { ALL_PRODUCTS } from "@/data/products-catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/about",
    "/insurance",
    "/compare",
    "/calculator",
    "/claims",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms",
    "/insurance-disclaimer",
    "/refund-policy",
    "/grievance-redressal",
    "/cookie-policy",
    "/data-protection",
  ];

  const categoryRoutes = CATEGORY_DEFINITIONS.map((c) => `/${c.routeSlug}`);
  const productRoutes = ALL_PRODUCTS.map((p) => `/insurance/${p.categorySlug}/${p.slug}`);

  return [...staticRoutes, ...categoryRoutes, ...productRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
}
