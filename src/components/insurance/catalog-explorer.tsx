"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Input, SelectNative } from "@/components/ui/form-controls";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CATEGORY_DEFINITIONS } from "@/data/categories";
import { ALL_PRODUCTS } from "@/data/products-catalog";

export function CatalogExplorer() {
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_PRODUCTS.filter((p) => {
      if (categoryFilter !== "all" && p.categorySlug !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.categorySlug.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EFE6E2] bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#1D1517]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Filter insurance products"
            placeholder="Search among all 50 insurance products (e.g. Zero Depreciation, ULIP, Cyber, Super Top-up)..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:w-56">
          <SelectNative
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories ({ALL_PRODUCTS.length})</option>
            {CATEGORY_DEFINITIONS.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </SelectNative>
        </div>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-400">
        Showing <strong>{filtered.length}</strong> product guide(s)
      </p>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => (
          <Card key={product.slug} className="flex flex-col justify-between">
            <CardHeader>
              <div className="mb-2">
                <Badge variant="default" className="uppercase">
                  {product.categorySlug}
                </Badge>
              </div>
              <CardTitle className="text-base">{product.name}</CardTitle>
              <CardDescription className="leading-relaxed">
                {product.shortDescription}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline" className="flex-1">
                <Link href={`/insurance/${product.categorySlug}/${product.slug}`}>
                  Product Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="ghost">
                <Link href={`/calculator?category=${product.calculatorType}`}>
                  Estimate
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
