"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, SelectNative } from "@/components/ui/form-controls";
import { CATEGORY_DEFINITIONS } from "@/data/categories";

export function HomeSearchBar() {
  const router = useRouter();
  const [category, setCategory] = React.useState("all");
  const [query, setQuery] = React.useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    router.push(`/compare${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto flex w-full max-w-4xl flex-col gap-3 rounded-2xl border border-[#EFE6E2] bg-white p-3 shadow-lg sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#1D1517]"
    >
      <div className="sm:w-52 shrink-0">
        <SelectNative
          aria-label="Select insurance category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {CATEGORY_DEFINITIONS.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </SelectNative>
      </div>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          aria-label="Search insurance plans or coverage needs"
          placeholder="Search plans, e.g. Family Floater, Term Life, Zero Dep..."
          className="pl-9"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <Button type="submit" size="lg" className="shrink-0">
        Search Plans
      </Button>
    </form>
  );
}
