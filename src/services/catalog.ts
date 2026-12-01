import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { InsuranceCategory, InsurancePolicy } from "@/types/database";

export interface CatalogQueryResult<T> {
  configured: boolean;
  data: T;
  error: string | null;
}

export async function fetchPublishedPolicies(filters?: {
  categorySlug?: string;
  providerSlug?: string;
  search?: string;
  featuredOnly?: boolean;
}): Promise<CatalogQueryResult<InsurancePolicy[]>> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      data: [],
      error: "Supabase configuration is required to load live database policy plans.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("insurance_policies")
      .select(`
        *,
        provider:provider_id (*),
        category:category_id (*),
        benefits:policy_benefits (id, title, description, display_order),
        exclusions:policy_exclusions (id, title, description, display_order)
      `)
      .eq("is_published", true)
      .order("is_featured", { ascending: false })
      .order("annual_premium_inr", { ascending: true });

    if (filters?.featuredOnly) {
      query = query.eq("is_featured", true);
    }

    const { data, error } = await query;
    if (error) {
      return { configured: true, data: [], error: error.message };
    }

    let list = (data ?? []) as unknown as InsurancePolicy[];

    if (filters?.categorySlug && filters.categorySlug !== "all") {
      list = list.filter((p) => p.category?.slug === filters.categorySlug);
    }
    if (filters?.providerSlug && filters.providerSlug !== "all") {
      list = list.filter((p) => p.provider?.slug === filters.providerSlug);
    }
    if (filters?.search?.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.provider?.name.toLowerCase().includes(q) ?? false) ||
          (p.category?.name.toLowerCase().includes(q) ?? false)
      );
    }

    return { configured: true, data: list, error: null };
  } catch (err) {
    return {
      configured: true,
      data: [],
      error: err instanceof Error ? err.message : "Failed to load policies from Supabase",
    };
  }
}

export async function fetchCategoriesFromDb(): Promise<CatalogQueryResult<InsuranceCategory[]>> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      data: [],
      error: "Supabase not configured",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("insurance_categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) {
      return { configured: true, data: [], error: error.message };
    }
    return { configured: true, data: (data ?? []) as InsuranceCategory[], error: null };
  } catch (err) {
    return {
      configured: true,
      data: [],
      error: err instanceof Error ? err.message : "Failed to load categories",
    };
  }
}

export async function fetchFaqsFromDb(categorySlug?: string) {
  if (!isSupabaseConfigured()) {
    return { configured: false, data: [], error: "Supabase not configured" };
  }

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("faqs")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (categorySlug) {
      query = query.or(`category_slug.is.null,category_slug.eq.${categorySlug}`);
    }

    const { data, error } = await query;
    if (error) return { configured: true, data: [], error: error.message };
    return { configured: true, data: data ?? [], error: null };
  } catch (err) {
    return {
      configured: true,
      data: [],
      error: err instanceof Error ? err.message : "Failed to load FAQs",
    };
  }
}
