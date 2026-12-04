import { describe, expect, it } from "vitest";
import { POST as calculatePost } from "@/app/api/calculate/route";
import { POST as contactPost } from "@/app/api/contact/route";
import { CATEGORY_DEFINITIONS, getCategoryBySlug } from "@/data/categories";
import { ALL_PRODUCTS, getProductBySlugs } from "@/data/products-catalog";

describe("API Route Integration & Catalog Integrity", () => {
  it("validates /api/calculate server-side across valid and invalid inputs", async () => {
    const validReq = new Request("http://localhost:3000/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "health",
        inputs: {
          planStructure: "individual",
          age: 29,
          familyMembers: 1,
          cityTier: "metro",
          sumInsuredInr: 500000,
          durationYears: 1,
          preExistingCondition: false,
          addons: [],
        },
      }),
    });

    const okRes = await calculatePost(validReq);
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.result.isDemoEstimate).toBe(true);
    expect(okJson.result.estimatedAnnualPremiumInr).toBeGreaterThan(0);

    const badReq = new Request("http://localhost:3000/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: "unknown", inputs: {} }),
    });
    const badRes = await calculatePost(badReq);
    expect(badRes.status).toBe(400);
  });

  it("validates /api/calculate server-side across multiple categories and malformed bodies", async () => {
    const scenarios = [
      {
        category: "car",
        inputs: {
          manufacturer: "Tata",
          model: "Nexon",
          registrationYear: 2024,
          fuelType: "Petrol",
          zone: "Zone A (Metro)",
          idvInr: 900000,
          coverType: "comprehensive",
          ncbPercent: 20,
          addons: ["Zero Depreciation"],
        },
      },
      {
        category: "travel",
        inputs: {
          travelType: "international",
          destination: "Singapore",
          startDate: "2027-02-01",
          endDate: "2027-02-07",
          travellersCount: 2,
          oldestTravellerAge: 32,
          coverageLevel: "enhanced",
        },
      },
      {
        category: "crop",
        inputs: {
          state: "Punjab",
          season: "Rabi",
          sumInsuredInr: 150000,
          hectares: 3,
        },
      },
    ];

    for (const scenario of scenarios) {
      const res = await calculatePost(
        new Request("http://localhost:3000/api/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(scenario),
        })
      );
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.result.isDemoEstimate).toBe(true);
      expect(data.result.estimatedAnnualPremiumInr).toBeGreaterThan(0);
    }

    const malformedReq = new Request("http://localhost:3000/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not valid json",
    });
    const malformedRes = await calculatePost(malformedReq);
    expect(malformedRes.status).toBe(400);
  });

  it("fails safely on /api/contact when Supabase configuration is absent", async () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    try {
      const req = new Request("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          mobile: "9876543210",
          subject: "Enquiry",
          category: "General",
          message: "Testing safe failure without Supabase credentials.",
        }),
      });
      const res = await contactPost(req);
      expect(res.status).toBe(503);
    } finally {
      if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey !== undefined) process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey;
    }
  });

  it("exposes all 8 categories and all 50 dedicated insurance product templates", () => {
    expect(CATEGORY_DEFINITIONS).toHaveLength(8);
    expect(getCategoryBySlug("health")?.name).toBe("Health Insurance");
    expect(getCategoryBySlug("business")?.name).toBe("Business Insurance");
    expect(ALL_PRODUCTS).toHaveLength(55);

    const seenKeys = new Set<string>();
    for (const product of ALL_PRODUCTS) {
      const compositeKey = `${product.categorySlug}/${product.slug}`;
      expect(seenKeys.has(compositeKey)).toBe(false);
      seenKeys.add(compositeKey);
      expect(product.overview.length).toBeGreaterThan(20);
      expect(product.benefits.length).toBeGreaterThan(0);
      expect(product.exclusions.length).toBeGreaterThan(0);
      expect(product.claimProcess.length).toBeGreaterThan(0);
      expect(product.faqs.length).toBeGreaterThan(0);
    }

    expect(getProductBySlugs("life", "term-life-insurance")?.name).toBe("Term Life Insurance");
    expect(getProductBySlugs("business", "cyber-insurance")?.name).toBe("Cyber Insurance");
    expect(getProductBySlugs("additional", "crop-insurance")?.name).toBe("Crop Insurance");
  });
});
